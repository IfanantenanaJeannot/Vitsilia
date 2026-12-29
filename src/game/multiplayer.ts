import type { BokaEntity, CaseCount, Difficulty, PlayerRole, RunnerEntity, TerrainTheme } from './types';

export const MAX_ONLINE_PLAYERS = 6;
export const ROOM_CODE_LENGTH = 5;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface RoomPlayerInfo {
  id: string;
  slot: number;
  name: string;
  role: PlayerRole;
  isHost: boolean;
  connected: boolean;
}

export interface RoomStatePayload {
  code: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'gameover';
  terrain: TerrainTheme;
  difficulty: Difficulty;
  cases: CaseCount;
  maxPlayers: number;
  players: RoomPlayerInfo[];
}

export interface OnlineGameFrame {
  code: string;
  status: 'playing' | 'gameover';
  cases: CaseCount;
  terrain: TerrainTheme;
  difficulty: Difficulty;
  timeLeft: number;
  scoreEnjehana: number;
  scoreBoka: number;
  winnerSide: PlayerRole | null;
  runners: RunnerEntity[];
  bokas: BokaEntity[];
  eventBanner: { key: 'safe' | 'captured' | 'boka_win' | 'enjehana_win' } | null;
}

export type ClientWsMessage =
  | {
      type: 'create_room';
      name: string;
      terrain: TerrainTheme;
      difficulty: Difficulty;
      cases: CaseCount;
      role: PlayerRole;
    }
  | {
      type: 'join_room';
      code: string;
      name: string;
      role: PlayerRole;
    }
  | { type: 'leave_room' }
  | { type: 'set_role'; role: PlayerRole }
  | {
      type: 'update_settings';
      terrain?: TerrainTheme;
      difficulty?: Difficulty;
      cases?: CaseCount;
    }
  | { type: 'start_match' }
  | { type: 'return_lobby' }
  | { type: 'input'; dx: number; dy: number }
  | { type: 'dash' }
  | { type: 'ping' };

export type ServerWsMessage =
  | { type: 'room_joined'; clientId: string; room: RoomStatePayload }
  | { type: 'room_state'; room: RoomStatePayload }
  | {
      type: 'room_error';
      code: 'not_found' | 'full' | 'in_game' | 'invalid_code' | 'not_host' | 'bad_request';
      message: string;
    }
  | { type: 'game_frame'; frame: OnlineGameFrame }
  | {
      type: 'game_event';
      kind: 'capture' | 'safe' | 'dash' | 'win_enjehana' | 'win_boka';
      x?: number;
      y?: number;
      playerId?: string;
    }
  | { type: 'pong' };

export function normalizeRoomCode(raw: string): string {
  return String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-HJ-NP-Z2-9]{5}$/.test(code);
}

export function formatPlayerLabel(slot: number): string {
  return `P${Math.max(1, Math.min(MAX_ONLINE_PLAYERS, Math.floor(slot)))}`;
}

export function allocatePlayerSlot(usedSlots: Iterable<number>): number {
  const used = new Set(usedSlots);
  for (let s = 1; s <= MAX_ONLINE_PLAYERS; s++) {
    if (!used.has(s)) return s;
  }
  return MAX_ONLINE_PLAYERS;
}

export function sanitizePlayerName(raw: unknown, fallback = 'P1'): string {
  const cleaned = String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function clampAxis(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-1, Math.min(1, num));
}

export function isValidTerrain(v: unknown): v is TerrainTheme {
  return v === 'antsaha' || v === 'antanana';
}

export function isValidRole(v: unknown): v is PlayerRole {
  return v === 'enjehana' || v === 'boka';
}

export function isValidDifficulty(v: unknown): v is Difficulty {
  return v === 'mora' || v === 'antonony' || v === 'sarotra';
}

export function isValidCases(v: unknown): v is CaseCount {
  return v === 4 || v === 6;
}
