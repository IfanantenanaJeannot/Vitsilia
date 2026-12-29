import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import {
  allocatePlayerSlot,
  clampAxis,
  ClientWsMessage,
  formatPlayerLabel,
  isValidCases,
  isValidDifficulty,
  isValidRole,
  isValidRoomCode,
  isValidTerrain,
  MAX_ONLINE_PLAYERS,
  normalizeRoomCode,
  OnlineGameFrame,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  RoomPlayerInfo,
  RoomStatePayload,
  sanitizePlayerName,
  ServerWsMessage,
} from './src/game/multiplayer';
import {
  assignForwardDefenseTargets,
  BOKA_RADIUS,
  checkBokaCapture,
  clampRunnerToCourt,
  computeCourtLayout,
  getBokaLineCoord,
  getCaseIndex,
  getDifficultyParams,
  getLineSpanBounds,
  getSpineSpanBounds,
  isInsideFinishZone,
  MALAGASY_BOYS,
  MALAGASY_GIRLS,
  PLAYER_RADIUS,
  RUNNER_DASH_COOLDOWN,
  RUNNER_DASH_DURATION,
  RUNNER_DASH_SPEED,
  RUNNER_SPEED,
  SCORE_BOKA_CATCH,
  SCORE_CASE_CROSS,
  SCORE_FINISH,
  SKIN_TONES,
  stepBokaOnLine,
  stepPlayerBokaOnLines,
} from './src/game/rules';
import type {
  BokaEntity,
  CaseCount,
  CourtLayout,
  Difficulty,
  PlayerRole,
  RunnerEntity,
  TerrainTheme,
} from './src/game/types';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TICK_MS = 33; // ~30 Hz authoritative simulation
const BROADCAST_EVERY_TICKS = 2; // ~15-20 Hz snapshot broadcast
const MAX_MSG_PER_SEC = 90;

interface ConnectedClient {
  id: string;
  ws: WebSocket;
  roomCode: string | null;
  name: string;
  role: PlayerRole;
  inputX: number;
  inputY: number;
  pendingDash: boolean;
  rateWindowStart: number;
  rateCount: number;
}

interface RoomMember {
  id: string;
  slot: number;
  name: string;
  role: PlayerRole;
  connected: boolean;
}

interface ActiveMatchState {
  layout: CourtLayout;
  runners: RunnerEntity[];
  bokas: BokaEntity[];
  timeLeft: number;
  scoreEnjehana: number;
  scoreBoka: number;
  winnerSide: PlayerRole | null;
  tickCount: number;
  eventBanner: OnlineGameFrame['eventBanner'];
  bannerTimer: number;
}

interface GameRoom {
  code: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'gameover';
  terrain: TerrainTheme;
  difficulty: Difficulty;
  cases: CaseCount;
  members: Map<string, RoomMember>;
  match: ActiveMatchState | null;
  createdAt: number;
}

const clients = new Map<string, ConnectedClient>();
const rooms = new Map<string, GameRoom>();

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = '';
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += ROOM_CODE_ALPHABET[crypto.randomInt(ROOM_CODE_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, ROOM_CODE_LENGTH);
}

function sendJson(ws: WebSocket, msg: ServerWsMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function sendError(
  ws: WebSocket,
  code: 'not_found' | 'full' | 'in_game' | 'invalid_code' | 'not_host' | 'bad_request',
  message: string
): void {
  sendJson(ws, { type: 'room_error', code, message });
}

function serializeRoom(room: GameRoom): RoomStatePayload {
  const players: RoomPlayerInfo[] = [];
  for (const m of room.members.values()) {
    players.push({
      id: m.id,
      slot: m.slot,
      name: m.name,
      role: m.role,
      isHost: m.id === room.hostId,
      connected: m.connected,
    });
  }
  players.sort((a, b) => a.slot - b.slot);
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    terrain: room.terrain,
    difficulty: room.difficulty,
    cases: room.cases,
    maxPlayers: MAX_ONLINE_PLAYERS,
    players,
  };
}

function broadcastToRoom(room: GameRoom, msg: ServerWsMessage): void {
  const raw = JSON.stringify(msg);
  for (const memberId of room.members.keys()) {
    const client = clients.get(memberId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(raw);
    }
  }
}

function broadcastRoomState(room: GameRoom): void {
  broadcastToRoom(room, { type: 'room_state', room: serializeRoom(room) });
}

function buildMatchForRoom(room: GameRoom): ActiveMatchState {
  const layout = computeCourtLayout(room.cases, 'horizontal');
  const params = getDifficultyParams(room.difficulty);
  const humanRunners: RoomMember[] = [];
  const humanBokas: RoomMember[] = [];

  for (const m of room.members.values()) {
    if (!m.connected) continue;
    if (m.role === 'boka') humanBokas.push(m);
    else humanRunners.push(m);
  }

  const totalRunners = Math.max(humanRunners.length, humanBokas.length > 0 && humanRunners.length === 0 ? 2 : 1);
  const totalBokas = Math.max(humanBokas.length, humanRunners.length > 0 && humanBokas.length === 0 ? 2 : 1);

  const runners: RunnerEntity[] = [];
  for (let i = 0; i < totalRunners; i++) {
    const human = humanRunners[i];
    const frac = (i + 1) / (totalRunners + 1);
    const rx = layout.courtX + layout.startSize * 0.65;
    const ry = layout.playY + layout.playH * frac;
    runners.push({
      id: human ? `runner_${human.id}` : `runner_ai_${i}`,
      name: human
        ? formatPlayerLabel(human.slot)
        : i % 2 === 1
          ? MALAGASY_GIRLS[i % MALAGASY_GIRLS.length]
          : MALAGASY_BOYS[i % MALAGASY_BOYS.length],
      gender: i % 2 === 1 ? 'girl' : 'boy',
      isPlayer: Boolean(human),
      ownerId: human?.id,
      x: rx,
      y: ry,
      vx: 0,
      vy: 0,
      radius: PLAYER_RADIUS,
      skinTone: SKIN_TONES[i % SKIN_TONES.length],
      jerseyColor: human ? '#D93829' : '#2B6EA6',
      dashTimer: 0,
      dashCooldown: 0,
      safe: false,
      caught: false,
      highestCase: 0,
      animPhase: i * 0.9,
      stumbleTimer: 0,
    });
  }

  const bokas: BokaEntity[] = [];
  const crossBounds = getLineSpanBounds(layout, BOKA_RADIUS);
  const spineBounds = getSpineSpanBounds(layout, BOKA_RADIUS);
  const interiorCount = Math.max(1, layout.cases - 1);

  for (let i = 0; i < totalBokas; i++) {
    const human = humanBokas[i];
    if (i === 0) {
      const startAlong = spineBounds.min + (spineBounds.max - spineBounds.min) * 0.5;
      bokas.push({
        id: human ? `boka_${human.id}` : `boka_ai_${i}`,
        name: human ? formatPlayerLabel(human.slot) : MALAGASY_BOYS[2 % MALAGASY_BOYS.length],
        gender: 'boy',
        isPlayer: Boolean(human),
        ownerId: human?.id,
        axis: 'spine',
        lineIndex: Math.floor(layout.cases / 2),
        targetLineIndex: null,
        targetSpine: false,
        retargetCooldown: 0,
        x: startAlong,
        y: layout.spineCoord,
        speedAlongLine: 0,
        radius: BOKA_RADIUS,
        skinTone: SKIN_TONES[2 % SKIN_TONES.length],
        dashTimer: 0,
        dashCooldown: 0,
        animPhase: 0,
        patrolDir: 1,
      });
      continue;
    }
    const ci = i - 1;
    const lineIndex = 1 + (ci % interiorCount);
    const lineCoord = getBokaLineCoord(lineIndex, layout);
    const frac = 0.25 + ((ci * 0.37) % 0.52);
    const along = crossBounds.min + (crossBounds.max - crossBounds.min) * frac;
    bokas.push({
      id: human ? `boka_${human.id}` : `boka_ai_${i}`,
      name: human
        ? formatPlayerLabel(human.slot)
        : i % 2 === 0
          ? MALAGASY_BOYS[(i + 2) % MALAGASY_BOYS.length]
          : MALAGASY_GIRLS[(i + 2) % MALAGASY_GIRLS.length],
      gender: i % 2 === 0 ? 'boy' : 'girl',
      isPlayer: Boolean(human),
      ownerId: human?.id,
      axis: 'cross',
      lineIndex,
      targetLineIndex: null,
      targetSpine: false,
      retargetCooldown: 0,
      x: lineCoord,
      y: along,
      speedAlongLine: 0,
      radius: BOKA_RADIUS,
      skinTone: SKIN_TONES[(i + 2) % SKIN_TONES.length],
      dashTimer: 0,
      dashCooldown: 0,
      animPhase: i * 0.85,
      patrolDir: i % 2 === 0 ? 1 : -1,
    });
  }

  return {
    layout,
    runners,
    bokas,
    timeLeft: params.roundDuration,
    scoreEnjehana: 0,
    scoreBoka: 0,
    winnerSide: null,
    tickCount: 0,
    eventBanner: null,
    bannerTimer: 0,
  };
}

function stepMatch(room: GameRoom, dt: number): void {
  const m = room.match;
  if (!m || room.status !== 'playing') return;

  const params = getDifficultyParams(room.difficulty);
  const casePts = Math.round(SCORE_CASE_CROSS * params.scoreMult);
  const finishPts = Math.round(SCORE_FINISH * params.scoreMult);
  const catchPts = Math.round(SCORE_BOKA_CATCH * params.scoreMult);

  m.timeLeft = Math.max(0, m.timeLeft - dt);
  if (m.bannerTimer > 0) {
    m.bannerTimer -= dt;
    if (m.bannerTimer <= 0) m.eventBanner = null;
  }

  // Update runners
  for (const r of m.runners) {
    if (r.caught || r.safe) {
      r.vx = 0;
      r.vy = 0;
      continue;
    }
    if (r.dashTimer > 0) r.dashTimer = Math.max(0, r.dashTimer - dt);
    if (r.dashCooldown > 0) r.dashCooldown = Math.max(0, r.dashCooldown - dt);

    const owner = r.ownerId ? clients.get(r.ownerId) : undefined;
    if (owner && r.isPlayer) {
      if (owner.pendingDash && r.dashCooldown <= 0) {
        r.dashTimer = RUNNER_DASH_DURATION;
        r.dashCooldown = RUNNER_DASH_COOLDOWN;
        owner.pendingDash = false;
        broadcastToRoom(room, { type: 'game_event', kind: 'dash', x: r.x, y: r.y, playerId: owner.id });
      } else {
        owner.pendingDash = false;
      }
      const mag = Math.hypot(owner.inputX, owner.inputY);
      const nx = mag > 1 ? owner.inputX / mag : owner.inputX;
      const ny = mag > 1 ? owner.inputY / mag : owner.inputY;
      const spd = r.dashTimer > 0 ? RUNNER_DASH_SPEED : RUNNER_SPEED;
      r.vx = nx * spd;
      r.vy = ny * spd;
    } else {
      // AI runner (dodges nearby Bokas and pushes toward FAHATONGAVANA)
      let vx = 1;
      let vy = 0;
      for (const b of m.bokas) {
        const dx = r.x - b.x;
        const dy = r.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < params.runnerAiDodgeRadius && d > 1) {
          const push = (params.runnerAiDodgeRadius - d) / params.runnerAiDodgeRadius;
          vy += (dy >= 0 ? 1 : -1) * push * 2.4;
        }
      }
      const mag = Math.hypot(vx, vy) || 1;
      const spd = RUNNER_SPEED * params.runnerAiSpeedMult;
      r.vx = (vx / mag) * spd;
      r.vy = (vy / mag) * spd;
    }

    r.x += r.vx * dt;
    r.y += r.vy * dt;
    clampRunnerToCourt(r, m.layout);
    if (Math.hypot(r.vx, r.vy) > 10) r.animPhase += dt * (r.dashTimer > 0 ? 1.8 : 1);

    const curCase = getCaseIndex(r.x, r.y, m.layout);
    if (curCase > r.highestCase && curCase <= m.layout.cases) {
      r.highestCase = curCase;
      m.scoreEnjehana += casePts;
    }

    if (isInsideFinishZone(r.x, r.y, m.layout)) {
      r.safe = true;
      m.scoreEnjehana += finishPts;
      m.eventBanner = { key: 'safe' };
      m.bannerTimer = 1.4;
      broadcastToRoom(room, { type: 'game_event', kind: 'safe', x: r.x, y: r.y, playerId: r.ownerId });
    }
  }

  // Update Bokas — strictly locked onto the white line network!
  assignForwardDefenseTargets(m.bokas, m.runners, m.layout, room.difficulty);
  for (const b of m.bokas) {
    if (b.dashTimer > 0) b.dashTimer = Math.max(0, b.dashTimer - dt);
    if (b.dashCooldown > 0) b.dashCooldown = Math.max(0, b.dashCooldown - dt);

    const owner = b.ownerId ? clients.get(b.ownerId) : undefined;
    if (owner && b.isPlayer) {
      if (owner.pendingDash && b.dashCooldown <= 0) {
        b.dashTimer = RUNNER_DASH_DURATION;
        b.dashCooldown = RUNNER_DASH_COOLDOWN;
        owner.pendingDash = false;
        broadcastToRoom(room, { type: 'game_event', kind: 'dash', x: b.x, y: b.y, playerId: owner.id });
      } else {
        owner.pendingDash = false;
      }
      stepPlayerBokaOnLines(b, owner.inputX, owner.inputY, m.layout, dt);
    } else {
      stepBokaOnLine(b, m.runners, m.bokas, m.layout, dt, room.difficulty);
    }
    if (Math.abs(b.speedAlongLine) > 8) b.animPhase += dt * (b.dashTimer > 0 ? 1.8 : 1);
  }

  // Check captures (frozen in place, never converted!)
  for (const r of m.runners) {
    if (r.caught || r.safe) continue;
    for (const b of m.bokas) {
      if (checkBokaCapture(r, b)) {
        r.caught = true;
        r.vx = 0;
        r.vy = 0;
        m.scoreBoka += catchPts;
        m.eventBanner = { key: 'captured' };
        m.bannerTimer = 1.6;
        broadcastToRoom(room, { type: 'game_event', kind: 'capture', x: r.x, y: r.y, playerId: b.ownerId });
        break;
      }
    }
  }

  const alive = m.runners.filter((r) => !r.caught && !r.safe).length;
  const safeCount = m.runners.filter((r) => r.safe).length;

  if (alive === 0 || m.timeLeft <= 0) {
    room.status = 'gameover';
    m.winnerSide = safeCount > 0 ? 'enjehana' : 'boka';
    m.eventBanner = { key: m.winnerSide === 'enjehana' ? 'enjehana_win' : 'boka_win' };
    m.bannerTimer = 3;
    broadcastToRoom(room, {
      type: 'game_event',
      kind: m.winnerSide === 'enjehana' ? 'win_enjehana' : 'win_boka',
    });
    broadcastGameFrame(room);
    broadcastRoomState(room);
    return;
  }

  m.tickCount++;
  if (m.tickCount % BROADCAST_EVERY_TICKS === 0) {
    broadcastGameFrame(room);
  }
}

function broadcastGameFrame(room: GameRoom): void {
  const m = room.match;
  if (!m) return;
  broadcastToRoom(room, {
    type: 'game_frame',
    frame: {
      code: room.code,
      status: room.status === 'gameover' ? 'gameover' : 'playing',
      cases: room.cases,
      terrain: room.terrain,
      difficulty: room.difficulty,
      timeLeft: m.timeLeft,
      scoreEnjehana: m.scoreEnjehana,
      scoreBoka: m.scoreBoka,
      winnerSide: m.winnerSide,
      runners: m.runners,
      bokas: m.bokas,
      eventBanner: m.eventBanner,
    },
  });
}

function leaveCurrentRoom(client: ConnectedClient): void {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  client.inputX = 0;
  client.inputY = 0;
  client.pendingDash = false;
  if (!room) return;

  room.members.delete(client.id);

  // If playing, hand over disconnected avatar to AI so remaining players finish smoothly
  if (room.match) {
    for (const r of room.match.runners) {
      if (r.ownerId === client.id) {
        r.isPlayer = false;
        r.ownerId = undefined;
      }
    }
    for (const b of room.match.bokas) {
      if (b.ownerId === client.id) {
        b.isPlayer = false;
        b.ownerId = undefined;
      }
    }
  }

  if (room.members.size === 0) {
    rooms.delete(room.code);
    return;
  }

  if (room.hostId === client.id) {
    const nextHost = room.members.values().next().value;
    if (nextHost) room.hostId = nextHost.id;
  }
  broadcastRoomState(room);
}

function handleMessage(client: ConnectedClient, rawData: string): void {
  const now = Date.now();
  if (now - client.rateWindowStart > 1000) {
    client.rateWindowStart = now;
    client.rateCount = 0;
  }
  client.rateCount++;
  if (client.rateCount > MAX_MSG_PER_SEC) return;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawData);
  } catch {
    sendError(client.ws, 'bad_request', 'Invalid JSON');
    return;
  }
  if (!parsed || typeof parsed !== 'object') return;
  const msg = parsed as Partial<ClientWsMessage> & { type?: string };

  switch (msg.type) {
    case 'ping': {
      sendJson(client.ws, { type: 'pong' });
      return;
    }

    case 'create_room': {
      leaveCurrentRoom(client);
      const code = generateRoomCode();
      const terrain: TerrainTheme = isValidTerrain(msg.terrain) ? msg.terrain : 'antsaha';
      const difficulty: Difficulty = isValidDifficulty(msg.difficulty) ? msg.difficulty : 'antonony';
      const cases: CaseCount = isValidCases(msg.cases) ? msg.cases : 4;
      const role: PlayerRole = isValidRole(msg.role) ? msg.role : 'enjehana';
      const name = sanitizePlayerName(msg.name, formatPlayerLabel(1));

      client.name = name;
      client.role = role;
      const room: GameRoom = {
        code,
        hostId: client.id,
        status: 'lobby',
        terrain,
        difficulty,
        cases,
        members: new Map([[client.id, { id: client.id, slot: 1, name, role, connected: true }]]),
        match: null,
        createdAt: Date.now(),
      };
      rooms.set(code, room);
      client.roomCode = code;
      sendJson(client.ws, { type: 'room_joined', clientId: client.id, room: serializeRoom(room) });
      return;
    }

    case 'join_room': {
      const code = normalizeRoomCode(String(msg.code ?? ''));
      if (!isValidRoomCode(code)) {
        sendError(client.ws, 'invalid_code', 'Code de salle invalide');
        return;
      }
      const room = rooms.get(code);
      if (!room) {
        sendError(client.ws, 'not_found', 'Salle introuvable');
        return;
      }
      if (room.members.size >= MAX_ONLINE_PLAYERS && !room.members.has(client.id)) {
        sendError(client.ws, 'full', 'Salle pleine (6 joueurs max)');
        return;
      }
      if (room.status === 'playing' && !room.members.has(client.id)) {
        sendError(client.ws, 'in_game', 'Partie déjà en cours');
        return;
      }

      leaveCurrentRoom(client);
      const slot = allocatePlayerSlot([...room.members.values()].map((m) => m.slot));
      const name = sanitizePlayerName(msg.name, formatPlayerLabel(slot));
      let role: PlayerRole = isValidRole(msg.role) ? msg.role : 'enjehana';
      // Gently auto-balance if one team already has 3+ players
      const bokaCount = [...room.members.values()].filter((m) => m.role === 'boka').length;
      const runnerCount = [...room.members.values()].filter((m) => m.role === 'enjehana').length;
      if (!isValidRole(msg.role)) {
        role = bokaCount < runnerCount ? 'boka' : 'enjehana';
      }

      client.name = name;
      client.role = role;
      room.members.set(client.id, { id: client.id, slot, name, role, connected: true });
      client.roomCode = code;
      sendJson(client.ws, { type: 'room_joined', clientId: client.id, room: serializeRoom(room) });
      broadcastRoomState(room);
      return;
    }

    case 'leave_room': {
      leaveCurrentRoom(client);
      return;
    }

    case 'set_role': {
      if (!client.roomCode || !isValidRole(msg.role)) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.status === 'playing') return;
      const member = room.members.get(client.id);
      if (!member) return;
      member.role = msg.role;
      client.role = msg.role;
      broadcastRoomState(room);
      return;
    }

    case 'update_settings': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.hostId !== client.id) {
        sendError(client.ws, 'not_host', 'Seul l’hôte peut modifier les paramètres');
        return;
      }
      if (room.status === 'playing') return;
      if (isValidTerrain(msg.terrain)) room.terrain = msg.terrain;
      if (isValidDifficulty(msg.difficulty)) room.difficulty = msg.difficulty;
      if (isValidCases(msg.cases)) room.cases = msg.cases;
      broadcastRoomState(room);
      return;
    }

    case 'start_match': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.hostId !== client.id) {
        sendError(client.ws, 'not_host', 'Seul l’hôte peut lancer la partie');
        return;
      }
      // Reset buffered inputs
      for (const id of room.members.keys()) {
        const c = clients.get(id);
        if (c) {
          c.inputX = 0;
          c.inputY = 0;
          c.pendingDash = false;
        }
      }
      room.status = 'playing';
      room.match = buildMatchForRoom(room);
      broadcastRoomState(room);
      broadcastGameFrame(room);
      return;
    }

    case 'return_lobby': {
      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room || room.hostId !== client.id) {
        sendError(client.ws, 'not_host', 'Seul l’hôte peut retourner au salon');
        return;
      }
      room.status = 'lobby';
      room.match = null;
      broadcastRoomState(room);
      return;
    }

    case 'input': {
      client.inputX = clampAxis(msg.dx);
      client.inputY = clampAxis(msg.dy);
      return;
    }

    case 'dash': {
      client.pendingDash = true;
      return;
    }
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size, maxPlayers: MAX_ONLINE_PLAYERS });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = normalizeRoomCode(req.params.code);
    if (!isValidRoomCode(code)) {
      res.status(400).json({ exists: false, error: 'invalid_code' });
      return;
    }
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      status: room.status,
      playerCount: room.members.size,
      maxPlayers: MAX_ONLINE_PLAYERS,
      terrain: room.terrain,
      difficulty: room.difficulty,
      cases: room.cases,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname);
    const clientDist = path.basename(distDir) === 'dist' ? distDir : path.resolve(__dirname, 'dist');
    app.use(express.static(clientDist));
    app.get(/^(?!\/api\/|\/ws).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 });

  wss.on('connection', (ws) => {
    const id = crypto.randomBytes(6).toString('hex');
    const client: ConnectedClient = {
      id,
      ws,
      roomCode: null,
      name: 'Mpilalao',
      role: 'enjehana',
      inputX: 0,
      inputY: 0,
      pendingDash: false,
      rateWindowStart: Date.now(),
      rateCount: 0,
    };
    clients.set(id, client);

    ws.on('message', (data) => {
      handleMessage(client, String(data));
    });

    ws.on('close', () => {
      leaveCurrentRoom(client);
      clients.delete(id);
    });

    ws.on('error', () => {
      leaveCurrentRoom(client);
      clients.delete(id);
    });
  });

  // Authoritative 30 Hz room simulation loop
  let lastTick = Date.now();
  setInterval(() => {
    const now = Date.now();
    const dt = Math.min(0.05, Math.max(0.005, (now - lastTick) / 1000));
    lastTick = now;
    for (const room of rooms.values()) {
      if (room.status === 'playing') {
        stepMatch(room, dt);
      }
    }
  }, TICK_MS);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Vitsilia Gasy server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
