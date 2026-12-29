import {
  AmbientCritter,
  BokaEntity,
  CourtLayout,
  FloatingText,
  GameConfig,
  GameOutcome,
  GameSnapshot,
  Language,
  PlayerRole,
  RunnerEntity,
  ScreenState,
} from './types';
import type { OnlineGameFrame, ServerWsMessage } from './multiplayer';
import {
  assignForwardDefenseTargets,
  checkBokaCapture,
  clampRunnerToCourt,
  computeCourtLayout,
  getCaseIndex,
  getDifficultyParams,
  isInsideFinishZone,
  ROUND_DURATION_BOKA,
  RUNNER_DASH_COOLDOWN,
  RUNNER_DASH_DURATION,
  RUNNER_DASH_SPEED,
  RUNNER_SPEED,
  SCORE_BOKA_CATCH,
  SCORE_CASE_CROSS,
  SCORE_FINISH,
  spawnCourtEntities,
  stepBokaOnLine,
  stepPlayerBokaOnLines,
} from './rules';
import { Particle, renderGame } from './renderer';
import { SoundEngine } from './audio';
import { getText } from './i18n';

const BEST_SCORE_KEY = 'vitsilia_gasy_best_score';

function createCritters(terrain: GameConfig['terrain'], orientation: 'horizontal' | 'vertical'): AmbientCritter[] {
  if (orientation === 'horizontal') {
    if (terrain === 'antsaha') {
      return [
        { kind: 'maki', x: 132, y: 150, baseX: 132, baseY: 150, scale: 1.05, flip: 1, phase: 0.4, speed: 0, color: '' },
        { kind: 'maki', x: 904, y: 516, baseX: 904, baseY: 516, scale: 0.98, flip: -1, phase: 1.9, speed: 0, color: '' },
        { kind: 'omby', x: 356, y: 146, baseX: 356, baseY: 146, scale: 0.96, flip: 1, phase: 0.2, speed: 12, color: '#8C512D' },
        { kind: 'omby', x: 690, y: 148, baseX: 690, baseY: 148, scale: 0.92, flip: -1, phase: 2.1, speed: 10, color: '#EFE5D5' },
        { kind: 'omby', x: 268, y: 522, baseX: 268, baseY: 522, scale: 1.04, flip: 1, phase: 1.2, speed: 14, color: '#A35E31' },
        { kind: 'omby', x: 755, y: 518, baseX: 755, baseY: 518, scale: 0.98, flip: -1, phase: 3.1, speed: 10, color: '#784426' },
      ];
    }
    return [
      { kind: 'maki', x: 96, y: 154, baseX: 96, baseY: 154, scale: 1.0, flip: 1, phase: 0.7, speed: 0, color: '' },
      { kind: 'akoho', x: 274, y: 152, baseX: 274, baseY: 152, scale: 1.08, flip: 1, phase: 0.3, speed: 15, color: '' },
      { kind: 'akoho', x: 432, y: 518, baseX: 432, baseY: 518, scale: 1.02, flip: -1, phase: 1.6, speed: 16, color: '' },
      { kind: 'akoho', x: 775, y: 152, baseX: 775, baseY: 152, scale: 1.06, flip: -1, phase: 2.8, speed: 14, color: '' },
      { kind: 'gana', x: 862, y: 514, baseX: 862, baseY: 514, scale: 1.08, flip: -1, phase: 0.9, speed: 14, color: '' },
      { kind: 'gana', x: 906, y: 524, baseX: 906, baseY: 524, scale: 0.96, flip: 1, phase: 2.2, speed: 12, color: '' },
      { kind: 'gana', x: 256, y: 524, baseX: 256, baseY: 524, scale: 1.0, flip: 1, phase: 1.4, speed: 12, color: '' },
    ];
  }
  if (terrain === 'antsaha') {
    return [
      { kind: 'maki', x: 28, y: 248, baseX: 28, baseY: 248, scale: 0.72, flip: 1, phase: 0.3, speed: 0, color: '' },
      { kind: 'omby', x: 26, y: 400, baseX: 26, baseY: 400, scale: 0.62, flip: 1, phase: 1.0, speed: 0, color: '#8C512D' },
      { kind: 'omby', x: 432, y: 380, baseX: 432, baseY: 380, scale: 0.64, flip: -1, phase: 2.1, speed: 0, color: '#EFE5D5' },
    ];
  }
  return [
    { kind: 'maki', x: 26, y: 246, baseX: 26, baseY: 246, scale: 0.68, flip: 1, phase: 0.5, speed: 0, color: '' },
    { kind: 'akoho', x: 26, y: 380, baseX: 26, baseY: 380, scale: 0.85, flip: 1, phase: 0.8, speed: 4, color: '' },
    { kind: 'gana', x: 434, y: 392, baseX: 434, baseY: 392, scale: 0.82, flip: -1, phase: 1.5, speed: 4, color: '' },
    { kind: 'akoho', x: 434, y: 486, baseX: 434, baseY: 486, scale: 0.85, flip: -1, phase: 2.3, speed: 4, color: '' },
  ];
}

export class VitsiliaEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onSnapshot: (snap: GameSnapshot) => void;
  public sound: SoundEngine;

  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private snapshotTimer = 0;
  private hitstopTimer = 0;

  private config: GameConfig;
  private lang: Language = 'mg';
  private screen: ScreenState = 'title';
  private orientation: 'horizontal' | 'vertical' = 'horizontal';
  private layout: CourtLayout;

  private score = 0;
  private bestScore = 0;
  private timeLeft = ROUND_DURATION_BOKA;
  private outcome: GameOutcome | null = null;
  private endAnimTimer = 0;
  private endWaveTimer = 0;
  private eventBanner: string | null = null;
  private eventBannerTimer = 0;

  private runners: RunnerEntity[] = [];
  private bokas: BokaEntity[] = [];
  private critters: AmbientCritter[] = [];
  private floatingTexts: FloatingText[] = [];
  private particles: Particle[] = [];
  private particleCursor = 0;

  private keys = new Set<string>();
  private touchVec = { x: 0, y: 0 };
  private touchVecP2 = { x: 0, y: 0 };
  private scoreBoka = 0;
  private winnerSide: PlayerRole | null = null;

  // Online multiplayer mode state
  private onlineActive = false;
  private onlineRoomCode: string | null = null;
  private onlineClientId: string | null = null;
  private onlinePlayerCount = 0;
  private onOnlineInput: ((dx: number, dy: number) => void) | null = null;
  private onOnlineDash: (() => void) | null = null;

  private shakeTrauma = 0;
  private width = 1040;
  private height = 580;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    initialConfig: GameConfig,
    initialLang: Language,
    sound: SoundEngine,
    onSnapshot: (snap: GameSnapshot) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas unavailable');
    this.ctx = context;
    this.config = { ...initialConfig };
    this.lang = initialLang;
    this.sound = sound;
    this.onSnapshot = onSnapshot;

    for (let i = 0; i < 140; i++) {
      this.particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, color: '#FFF', life: 0, maxLife: 1, gravity: 0 });
    }

    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      if (saved) this.bestScore = parseInt(saved, 10) || 0;
    } catch {
      this.bestScore = 0;
    }

    this.layout = computeCourtLayout(this.config.cases, this.orientation);
    this.critters = createCritters(this.config.terrain, this.orientation);
    this.resetEntities();
    this.bindEvents();
    this.handleResize();
    this.pushSnapshot();
    this.startLoop();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', this.handleResize);
    }
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.handleResize);
    this.resizeObserver?.disconnect();
    this.sound.stopMusic();
  }

  private handleResize = (): void => {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.width = Math.max(240, rect.width);
    this.height = Math.max(240, rect.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    if (this.onlineActive) {
      // Online matches always share canonical horizontal court coordinates across desktop & mobile
      if (this.orientation !== 'horizontal') {
        this.orientation = 'horizontal';
        this.layout = computeCourtLayout(this.config.cases, 'horizontal');
        this.critters = createCritters(this.config.terrain, 'horizontal');
      }
      return;
    }

    const nextOrient = this.width / this.height < 0.85 ? 'vertical' : 'horizontal';
    if (nextOrient !== this.orientation || this.runners.length === 0) {
      this.orientation = nextOrient;
      this.layout = computeCourtLayout(this.config.cases, this.orientation);
      this.critters = createCritters(this.config.terrain, this.orientation);
      this.resetEntities();
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (code === 'KeyM') {
      this.sound.toggleMute();
      return;
    }
    if (this.screen === 'playing') {
      if (code === 'Escape' || code === 'KeyP') {
        if (!this.onlineActive) this.pauseGame();
        return;
      }
      if (code === 'KeyR' && !this.onlineActive) {
        this.startNewGame();
        return;
      }
      if (code === 'Space') {
        this.triggerDash();
      }
      if (this.config.playMode === 'local' && !this.onlineActive && (code === 'Enter' || code === 'ShiftRight')) {
        this.triggerDashP2();
      }
    } else if (this.screen === 'paused' && (code === 'Escape' || code === 'KeyP')) {
      this.resumeGame();
      return;
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  public setTouchInput(dx: number, dy: number): void {
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      this.touchVec.x = dx / mag;
      this.touchVec.y = dy / mag;
    } else {
      this.touchVec.x = dx;
      this.touchVec.y = dy;
    }
  }

  public setTouchInputP2(dx: number, dy: number): void {
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      this.touchVecP2.x = dx / mag;
      this.touchVecP2.y = dy / mag;
    } else {
      this.touchVecP2.x = dx;
      this.touchVecP2.y = dy;
    }
  }

  public setOnlineHooks(onInput: (dx: number, dy: number) => void, onDash: () => void): void {
    this.onOnlineInput = onInput;
    this.onOnlineDash = onDash;
  }

  public triggerDash(): void {
    if (this.screen !== 'playing') return;
    if (this.onlineActive) {
      this.sound.unlock();
      this.onOnlineDash?.();
      return;
    }
    if (this.config.playMode === 'local') {
      const p1 = this.runners.find((r) => r.isPlayer);
      if (!p1 || p1.caught || p1.safe || p1.dashCooldown > 0) return;
      p1.dashTimer = RUNNER_DASH_DURATION;
      p1.dashCooldown = RUNNER_DASH_COOLDOWN;
      this.sound.unlock();
      this.sound.playDash();
      this.spawnParticles(p1.x, p1.y + 8, 8, '#FFF0C2', 75);
      return;
    }
    if (this.config.role === 'boka') {
      const playerBoka = this.bokas.find((b) => b.isPlayer);
      if (!playerBoka || playerBoka.dashCooldown > 0) return;
      playerBoka.dashTimer = RUNNER_DASH_DURATION;
      playerBoka.dashCooldown = RUNNER_DASH_COOLDOWN;
      this.sound.unlock();
      this.sound.playDash();
      this.spawnParticles(playerBoka.x, playerBoka.y + 8, 8, '#FFE26A', 75);
      return;
    }
    const player = this.runners.find((r) => r.isPlayer);
    if (!player || player.caught || player.safe || player.dashCooldown > 0) return;
    player.dashTimer = RUNNER_DASH_DURATION;
    player.dashCooldown = RUNNER_DASH_COOLDOWN;
    this.sound.unlock();
    this.sound.playDash();
    this.spawnParticles(player.x, player.y + 8, 8, '#FFF0C2', 75);
  }

  public triggerDashP2(): void {
    if (this.screen !== 'playing' || this.onlineActive || this.config.playMode !== 'local') return;
    const p2 = this.bokas.find((b) => b.isPlayer);
    if (!p2 || p2.dashCooldown > 0) return;
    p2.dashTimer = RUNNER_DASH_DURATION;
    p2.dashCooldown = RUNNER_DASH_COOLDOWN;
    this.sound.unlock();
    this.sound.playDash();
    this.spawnParticles(p2.x, p2.y + 8, 8, '#FFE26A', 75);
  }

  public startOnlineMatch(
    roomCode: string,
    myClientId: string,
    frame: OnlineGameFrame,
    playerCount: number
  ): void {
    this.sound.unlock();
    this.sound.playClick();
    this.onlineActive = true;
    this.onlineRoomCode = roomCode;
    this.onlineClientId = myClientId;
    this.onlinePlayerCount = playerCount;
    this.orientation = 'horizontal';
    this.config = {
      ...this.config,
      playMode: 'online',
      terrain: frame.terrain,
      difficulty: frame.difficulty,
      cases: frame.cases,
    };
    this.layout = computeCourtLayout(frame.cases, 'horizontal');
    this.critters = createCritters(frame.terrain, 'horizontal');
    this.floatingTexts = [];
    for (const p of this.particles) p.active = false;
    this.keys.clear();
    this.touchVec = { x: 0, y: 0 };
    this.outcome = null;
    this.winnerSide = null;
    this.endAnimTimer = 0;
    this.endWaveTimer = 0;
    this.screen = 'playing';
    this.sound.setMusicMood('playing');
    document.body.dataset.state = 'playing';
    this.applyOnlineFrame(frame, playerCount);
  }

  public applyOnlineFrame(frame: OnlineGameFrame, playerCount?: number): void {
    if (!this.onlineActive) return;
    if (playerCount !== undefined) this.onlinePlayerCount = playerCount;

    const myId = this.onlineClientId;
    const amBoka = frame.bokas.some((b) => b.ownerId === myId);
    this.config.role = amBoka ? 'boka' : 'enjehana';

    this.runners = frame.runners.map((r) => ({
      ...r,
      isPlayer: r.ownerId === myId,
      name: r.ownerId === myId ? 'IANAO' : r.name,
    }));
    this.bokas = frame.bokas.map((b) => ({
      ...b,
      isPlayer: b.ownerId === myId,
      name: b.ownerId === myId ? 'IANAO' : b.name,
    }));
    this.timeLeft = frame.timeLeft;
    this.score = amBoka ? frame.scoreBoka : frame.scoreEnjehana;
    this.scoreBoka = frame.scoreBoka;

    const t = getText(this.lang);
    if (frame.eventBanner?.key === 'safe') this.eventBanner = t.eventSafe;
    else if (frame.eventBanner?.key === 'captured') this.eventBanner = t.eventCaptured;
    else if (frame.eventBanner?.key === 'boka_win') this.eventBanner = t.bokaWinTitle;
    else if (frame.eventBanner?.key === 'enjehana_win') this.eventBanner = t.winTitle;
    else this.eventBanner = null;

    if (frame.status === 'gameover' && this.screen !== 'gameover') {
      this.winnerSide = frame.winnerSide;
      const won =
        (amBoka && frame.winnerSide === 'boka') || (!amBoka && frame.winnerSide === 'enjehana');
      this.outcome = won ? 'win' : amBoka ? 'escaped' : 'caught';
      this.endAnimTimer = 0;
      this.endWaveTimer = 0;
      const cx = this.layout.courtX + this.layout.courtW * 0.5;
      const cy = this.layout.courtY + this.layout.courtH * 0.45;
      if (won) {
        this.sound.playVictory();
        this.spawnConfettiBurst(cx, cy, 42);
      } else {
        this.sound.playDefeat();
        this.spawnParticles(cx, cy, 24, '#D93829', 145);
      }
      this.screen = 'gameover';
      this.sound.setMusicMood('gameover');
      document.body.dataset.state = 'gameover';
    }

    this.pushSnapshot();
  }

  public applyOnlineEvent(evt: Extract<ServerWsMessage, { type: 'game_event' }>): void {
    if (!this.onlineActive) return;
    if (evt.kind === 'capture' && evt.x !== undefined && evt.y !== undefined) {
      this.sound.playCapture();
      this.shakeTrauma = 0.45;
      this.spawnParticles(evt.x, evt.y, 20, '#D93829', 135);
      this.spawnParticles(evt.x, evt.y, 10, '#F2C12E', 90);
    } else if (evt.kind === 'safe' && evt.x !== undefined && evt.y !== undefined) {
      this.sound.playSafeEscape();
      this.spawnParticles(evt.x, evt.y, 18, '#F2C12E', 110);
    } else if (evt.kind === 'dash' && evt.x !== undefined && evt.y !== undefined) {
      this.sound.playDash();
      this.spawnParticles(evt.x, evt.y + 8, 8, '#FFE26A', 75);
    }
  }

  public leaveOnlineMatch(): void {
    this.onlineActive = false;
    this.onlineRoomCode = null;
    this.onlineClientId = null;
    this.onlinePlayerCount = 0;
    const nextOrient = this.width / this.height < 0.85 ? 'vertical' : 'horizontal';
    this.orientation = nextOrient;
    this.layout = computeCourtLayout(this.config.cases, nextOrient);
    this.critters = createCritters(this.config.terrain, nextOrient);
    this.returnToTitle();
  }

  public updateConfig(next: GameConfig): void {
    if (this.onlineActive) return;
    const changed =
      next.terrain !== this.config.terrain ||
      next.role !== this.config.role ||
      next.playMode !== this.config.playMode ||
      next.difficulty !== this.config.difficulty ||
      next.cases !== this.config.cases ||
      next.teamSize !== this.config.teamSize;
    this.config = { ...next };
    if (changed) {
      this.layout = computeCourtLayout(this.config.cases, this.orientation);
      this.critters = createCritters(this.config.terrain, this.orientation);
      if (this.screen === 'title') {
        this.resetEntities();
      }
      this.pushSnapshot();
    }
  }

  public setLanguage(lang: Language): void {
    this.lang = lang;
    this.pushSnapshot();
  }

  public startNewGame(): void {
    if (this.onlineActive) return;
    this.sound.unlock();
    this.sound.playClick();
    this.score = 0;
    this.scoreBoka = 0;
    this.outcome = null;
    this.winnerSide = null;
    this.endAnimTimer = 0;
    this.endWaveTimer = 0;
    this.timeLeft = getDifficultyParams(this.config.difficulty).roundDuration;
    this.layout = computeCourtLayout(this.config.cases, this.orientation);
    this.critters = createCritters(this.config.terrain, this.orientation);
    this.resetEntities();
    this.keys.clear();
    this.touchVec = { x: 0, y: 0 };
    this.touchVecP2 = { x: 0, y: 0 };
    this.screen = 'playing';
    this.sound.setMusicMood('playing');
    document.body.dataset.state = 'playing';
    this.pushSnapshot();
  }

  public pauseGame(): void {
    if (this.screen !== 'playing' || this.onlineActive) return;
    this.screen = 'paused';
    this.sound.setMusicMood('paused');
    document.body.dataset.state = 'paused';
    this.keys.clear();
    this.touchVec = { x: 0, y: 0 };
    this.touchVecP2 = { x: 0, y: 0 };
    this.pushSnapshot();
  }

  public resumeGame(): void {
    if (this.screen !== 'paused') return;
    this.sound.playClick();
    this.screen = 'playing';
    this.sound.setMusicMood('playing');
    document.body.dataset.state = 'playing';
    this.pushSnapshot();
  }

  public returnToTitle(): void {
    this.sound.playClick();
    this.onlineActive = false;
    this.onlineRoomCode = null;
    this.onlineClientId = null;
    this.onlinePlayerCount = 0;
    this.keys.clear();
    this.touchVec = { x: 0, y: 0 };
    this.touchVecP2 = { x: 0, y: 0 };
    this.screen = 'title';
    this.sound.setMusicMood('title');
    this.outcome = null;
    this.winnerSide = null;
    this.endAnimTimer = 0;
    this.endWaveTimer = 0;
    document.body.dataset.state = 'title';
    this.resetEntities();
    this.pushSnapshot();
  }

  private resetEntities(): void {
    const spawned = spawnCourtEntities(
      this.layout,
      this.config.playMode === 'local' ? 'enjehana' : this.config.role,
      this.config.teamSize
    );
    this.runners = spawned.runners;
    this.bokas = spawned.bokas;
    if (this.config.playMode === 'local') {
      if (this.runners[0]) {
        this.runners[0].isPlayer = true;
        this.runners[0].name = 'P1';
      }
      if (this.bokas[0]) {
        this.bokas[0].isPlayer = true;
        this.bokas[0].name = 'P2';
      }
    }
    this.floatingTexts = [];
    this.eventBanner = null;
    this.eventBannerTimer = 0;
    this.shakeTrauma = 0;
    this.hitstopTimer = 0;
    for (const p of this.particles) p.active = false;
  }

  private setBanner(text: string, duration = 1.6): void {
    this.eventBanner = text;
    this.eventBannerTimer = duration;
  }

  private finishGame(outcome: GameOutcome): void {
    this.outcome = outcome;
    this.endAnimTimer = 0;
    this.endWaveTimer = 0;
    const cx = this.layout.courtX + this.layout.courtW * 0.5;
    const cy = this.layout.courtY + this.layout.courtH * 0.45;
    if (outcome === 'win') {
      const scoreMult = getDifficultyParams(this.config.difficulty).scoreMult;
      const timeBonus = Math.round(Math.round(this.timeLeft) * 2 * scoreMult);
      this.score += timeBonus;
      this.sound.playVictory();
      this.shakeTrauma = 0.22;
      this.spawnConfettiBurst(cx, cy, 42);
      this.spawnConfettiBurst(cx - 160, cy + 20, 22);
      this.spawnConfettiBurst(cx + 160, cy + 20, 22);
    } else {
      this.sound.playDefeat();
      this.shakeTrauma = 0.55;
      this.spawnParticles(cx, cy, 26, '#D93829', 150);
      this.spawnParticles(cx, cy, 18, '#9A8C84', 110);
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore));
      } catch {
        // ignore quota errors
      }
    }
    this.screen = 'gameover';
    this.sound.setMusicMood('gameover');
    document.body.dataset.state = 'gameover';
    this.pushSnapshot();
  }

  private spawnConfettiBurst(x: number, y: number, count: number): void {
    const palette = ['#D93829', '#4F9A3D', '#F2C12E', '#FFF8EB', '#2B6EA6'];
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      const a = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
      const s = 110 + Math.random() * 170;
      p.active = true;
      p.shape = 'confetti';
      p.x = x + (Math.random() * 2 - 1) * 55;
      p.y = y + (Math.random() * 2 - 1) * 28;
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s - 45;
      p.size = 4.5 + Math.random() * 3.5;
      p.color = palette[i % palette.length];
      p.maxLife = 1.1 + Math.random() * 0.9;
      p.life = p.maxLife;
      p.gravity = 190;
      p.angle = Math.random() * Math.PI * 2;
      p.spin = (Math.random() * 2 - 1) * 8.5;
    }
  }

  private spawnParticles(x: number, y: number, count: number, color: string, speed = 80): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      p.active = true;
      p.shape = 'circle';
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s - 22;
      p.size = 3 + Math.random() * 3.5;
      p.color = color;
      p.maxLife = 0.28 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.gravity = 120;
      p.angle = 0;
      p.spin = 0;
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.floatingTexts.push({ x, y, vy: -36, text, color, life: 0.9, maxLife: 0.9, scale });
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      this.update(dt);
      if (this.screen !== 'title') this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    this.elapsed += dt;

    for (const c of this.critters) {
      if (c.speed > 0) c.x = c.baseX + Math.sin(this.elapsed * 0.55 + c.phase) * c.speed;
    }

    // Gentle ambient patrol on title screen so the live court feels alive (Bokas stay strictly ON their lines!)
    if (this.screen === 'title') {
      for (const b of this.bokas) {
        stepBokaOnLine(b, [], this.bokas, this.layout, dt * 0.45);
        b.animPhase += dt * 0.8;
      }
      return;
    }

    // Keep celebratory confetti / defeat dust & particles animating on gameover screen!
    if (this.screen === 'gameover') {
      this.endAnimTimer += dt;
      this.endWaveTimer += dt;
      if (this.outcome === 'win' && this.endAnimTimer < 4.2 && this.endWaveTimer >= 0.48) {
        this.endWaveTimer = 0;
        const rx = this.layout.courtX + 80 + Math.random() * (this.layout.courtW - 160);
        const ry = this.layout.courtY + 30 + Math.random() * (this.layout.courtH * 0.4);
        this.spawnConfettiBurst(rx, ry, 20);
      } else if (this.outcome !== 'win' && this.endAnimTimer < 3.5 && this.endWaveTimer >= 0.42) {
        this.endWaveTimer = 0;
        const rx = this.layout.courtX + Math.random() * this.layout.courtW;
        this.spawnParticles(rx, this.layout.courtY + 8, 3, '#A8948C', 32);
      }
      for (const p of this.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.shape === 'confetti') {
          p.angle = (p.angle ?? 0) + (p.spin ?? 0) * dt;
          p.vx *= 0.992;
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y += ft.vy * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.2);
      return;
    }

    if (this.screen !== 'playing') return;

    if (this.onlineActive) {
      // Send local player's raw input vector to the authoritative room server
      let ix = this.touchVec.x;
      let iy = this.touchVec.y;
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) ix -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) ix += 1;
      if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) iy -= 1;
      if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) iy += 1;
      const imag = Math.hypot(ix, iy);
      if (imag > 1) {
        ix /= imag;
        iy /= imag;
      }
      this.onOnlineInput?.(ix, iy);

      // Update cosmetic local particles/shake while server streams exact positions
      for (const p of this.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.5);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    const isLocal2P = this.config.playMode === 'local';

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      const safeCount = this.runners.filter((r) => r.safe).length;
      if (isLocal2P) {
        this.winnerSide = safeCount > 0 ? 'enjehana' : 'boka';
        this.finishGame('win');
      } else if (this.config.role === 'boka') {
        this.winnerSide = safeCount === 0 ? 'boka' : 'enjehana';
        this.finishGame(safeCount === 0 ? 'win' : 'escaped');
      } else {
        this.winnerSide = safeCount > 0 ? 'enjehana' : 'boka';
        this.finishGame(safeCount > 0 ? 'win' : 'timeout');
      }
      return;
    }

    // Player 1 input vector (in Local 2P: WASD only; in Solo: WASD + Arrows)
    let ix = this.touchVec.x;
    let iy = this.touchVec.y;
    if (this.keys.has('KeyA') || (!isLocal2P && this.keys.has('ArrowLeft'))) ix -= 1;
    if (this.keys.has('KeyD') || (!isLocal2P && this.keys.has('ArrowRight'))) ix += 1;
    if (this.keys.has('KeyW') || (!isLocal2P && this.keys.has('ArrowUp'))) iy -= 1;
    if (this.keys.has('KeyS') || (!isLocal2P && this.keys.has('ArrowDown'))) iy += 1;
    const imag = Math.hypot(ix, iy);
    if (imag > 1) {
      ix /= imag;
      iy /= imag;
    }

    // Player 2 input vector (Local 2P Boka: Arrow keys + right touch pad)
    let ix2 = this.touchVecP2.x;
    let iy2 = this.touchVecP2.y;
    if (isLocal2P) {
      if (this.keys.has('ArrowLeft')) ix2 -= 1;
      if (this.keys.has('ArrowRight')) ix2 += 1;
      if (this.keys.has('ArrowUp')) iy2 -= 1;
      if (this.keys.has('ArrowDown')) iy2 += 1;
      const mag2 = Math.hypot(ix2, iy2);
      if (mag2 > 1) {
        ix2 /= mag2;
        iy2 /= mag2;
      }
    }

    const t = getText(this.lang);

    const diffParams = getDifficultyParams(this.config.difficulty);
    const casePts = Math.round(SCORE_CASE_CROSS * diffParams.scoreMult);
    const finishPts = Math.round(SCORE_FINISH * diffParams.scoreMult);
    const catchPts = Math.round(SCORE_BOKA_CATCH * diffParams.scoreMult);

    // Update runners
    for (const r of this.runners) {
      if (r.caught || r.safe) {
        r.vx = 0;
        r.vy = 0;
        continue;
      }
      if (r.dashTimer > 0) r.dashTimer = Math.max(0, r.dashTimer - dt);
      if (r.dashCooldown > 0) r.dashCooldown = Math.max(0, r.dashCooldown - dt);
      if (r.stumbleTimer > 0) r.stumbleTimer = Math.max(0, r.stumbleTimer - dt);

      const speedMult = r.stumbleTimer > 0 ? 0.48 : 1;
      if (r.isPlayer) {
        const spd = (r.dashTimer > 0 ? RUNNER_DASH_SPEED : RUNNER_SPEED) * speedMult;
        r.vx = ix * spd;
        r.vy = iy * spd;
      } else {
        this.updateTeammateAi(r, dt, speedMult);
      }

      r.x += r.vx * dt;
      r.y += r.vy * dt;
      clampRunnerToCourt(r, this.layout);
      if (Math.hypot(r.vx, r.vy) > 10) r.animPhase += dt * (r.dashTimer > 0 ? 1.8 : 1);

      const curCase = getCaseIndex(r.x, r.y, this.layout);
      if (curCase > r.highestCase && curCase <= this.layout.cases) {
        r.highestCase = curCase;
        if (isLocal2P || this.config.role === 'enjehana') {
          this.score += casePts;
          this.sound.playCaseCross(curCase);
          this.addFloatingText(r.x, r.y - 28, `+${casePts}`, '#FFF8EB', 0.95);
        }
      }

      if (isInsideFinishZone(r.x, r.y, this.layout)) {
        r.safe = true;
        if (isLocal2P || this.config.role === 'enjehana') {
          this.score += finishPts;
          this.sound.playSafeEscape();
          this.spawnParticles(r.x, r.y, 18, '#F2C12E', 110);
          this.addFloatingText(r.x, r.y - 28, `+${finishPts}`, '#FFE26A', 1.25);
          this.setBanner(t.eventSafe, 1.4);
        } else {
          this.sound.playBounce();
          this.spawnParticles(r.x, r.y, 14, '#2B6EA6', 90);
          this.setBanner(t.bokaLoseTitle, 1.4);
        }
      }
    }

    // Update Bokas — STRICTLY LOCKED TO THE WHITE LINE NETWORK (cross lines + central spine)!
    assignForwardDefenseTargets(this.bokas, this.runners, this.layout, this.config.difficulty);
    for (const b of this.bokas) {
      if (b.dashTimer > 0) b.dashTimer = Math.max(0, b.dashTimer - dt);
      if (b.dashCooldown > 0) b.dashCooldown = Math.max(0, b.dashCooldown - dt);

      if (b.isPlayer) {
        stepPlayerBokaOnLines(b, isLocal2P ? ix2 : ix, isLocal2P ? iy2 : iy, this.layout, dt);
      } else {
        stepBokaOnLine(b, this.runners, this.bokas, this.layout, dt, this.config.difficulty);
      }
      if (Math.abs(b.speedAlongLine) > 8) b.animPhase += dt * (b.dashTimer > 0 ? 1.8 : 1);
    }

    // Check line captures: caught Enjehana simply freeze in place and cannot move anymore!
    for (const r of this.runners) {
      if (r.caught || r.safe) continue;
      for (const b of this.bokas) {
        if (checkBokaCapture(r, b)) {
          r.caught = true;
          r.vx = 0;
          r.vy = 0;
          this.hitstopTimer = 0.08;
          this.shakeTrauma = 0.5;
          this.sound.playCapture();
          this.spawnParticles(r.x, r.y, 22, '#D93829', 140);
          this.spawnParticles(r.x, r.y, 10, '#F2C12E', 95);
          if (isLocal2P) {
            this.scoreBoka += catchPts;
            this.addFloatingText(r.x, r.y - 28, `+${catchPts}`, '#FFE26A', 1.25);
            this.setBanner(t.eventCaptured, 1.5);
          } else if (this.config.role === 'boka') {
            this.score += catchPts;
            this.addFloatingText(r.x, r.y - 28, `+${catchPts}`, '#FFE26A', 1.25);
            this.setBanner(t.eventBokaCatch, 1.4);
          } else {
            this.setBanner(t.eventCaptured, 1.8);
          }
          break;
        }
      }
    }

    // Update particles & floating texts
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.5);
    if (this.eventBannerTimer > 0) {
      this.eventBannerTimer -= dt;
      if (this.eventBannerTimer <= 0) this.eventBanner = null;
    }

    // Win/Loss check
    const alive = this.runners.filter((r) => !r.caught && !r.safe).length;
    const safe = this.runners.filter((r) => r.safe).length;
    if (alive === 0) {
      if (isLocal2P) {
        this.winnerSide = safe > 0 ? 'enjehana' : 'boka';
        this.finishGame('win');
      } else if (this.config.role === 'boka') {
        this.winnerSide = safe === 0 ? 'boka' : 'enjehana';
        this.finishGame(safe === 0 ? 'win' : 'escaped');
      } else {
        this.winnerSide = safe > 0 ? 'enjehana' : 'boka';
        this.finishGame(safe > 0 ? 'win' : 'caught');
      }
      return;
    }

    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.08) {
      this.snapshotTimer = 0;
      this.pushSnapshot();
    }
  }

  private updateTeammateAi(r: RunnerEntity, dt: number, speedMult: number): void {
    const params = getDifficultyParams(this.config.difficulty);
    const dodgeRadius = params.runnerAiDodgeRadius;
    const isH = this.layout.orientation === 'horizontal';
    let vx = isH ? 1 : 0;
    let vy = isH ? 0 : -1;

    for (const b of this.bokas) {
      const dx = r.x - b.x;
      const dy = r.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < dodgeRadius && d > 1) {
        const push = (dodgeRadius - d) / dodgeRadius;
        if (isH) vy += (dy >= 0 ? 1 : -1) * push * 2.4;
        else vx += (dx >= 0 ? 1 : -1) * push * 2.4;
      }
    }

    const mag = Math.hypot(vx, vy) || 1;
    const speedFactor = this.config.role === 'boka' ? params.runnerAiSpeedMult : 0.72;
    const spd = RUNNER_SPEED * speedFactor * speedMult * (0.94 + Math.sin(this.elapsed * 1.3 + r.animPhase) * 0.06);
    r.vx = (vx / mag) * spd;
    r.vy = (vy / mag) * spd;
    void dt;
  }

  private draw(): void {
    this.ctx.save();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const shakeMag = this.shakeTrauma * this.shakeTrauma * 10;
    const shakeX = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;
    const shakeY = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;

    renderGame(this.ctx, this.width, this.height, {
      layout: this.layout,
      terrain: this.config.terrain,
      lang: this.lang,
      role: this.config.role,
      runners: this.runners,
      bokas: this.bokas,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      critters: this.critters,
      elapsed: this.elapsed,
      shakeX,
      shakeY,
      isTitle: this.screen === 'title',
      outcome: this.screen === 'gameover' ? this.outcome : null,
      endAnimTimer: this.endAnimTimer,
    });

    this.ctx.restore();
  }

  private pushSnapshot(): void {
    const isLocal2P = this.config.playMode === 'local' && !this.onlineActive;
    const playerDashCooldown = isLocal2P
      ? this.runners.find((r) => r.isPlayer)?.dashCooldown ?? 0
      : this.config.role === 'boka'
        ? this.bokas.find((b) => b.isPlayer)?.dashCooldown ?? 0
        : this.runners.find((r) => r.isPlayer)?.dashCooldown ?? 0;
    const dashReadyRatio = Math.max(0, Math.min(1, 1 - playerDashCooldown / RUNNER_DASH_COOLDOWN));

    const p2Cooldown = isLocal2P ? this.bokas.find((b) => b.isPlayer)?.dashCooldown ?? 0 : 0;
    const dashReadyRatioP2 = Math.max(0, Math.min(1, 1 - p2Cooldown / RUNNER_DASH_COOLDOWN));

    const playerRunner = this.runners.find((r) => r.isPlayer);
    const currentCase = playerRunner ? getCaseIndex(playerRunner.x, playerRunner.y, this.layout) : 0;

    this.onSnapshot({
      screen: this.screen,
      playMode: this.onlineActive ? 'online' : this.config.playMode,
      role: this.config.role,
      terrain: this.config.terrain,
      difficulty: this.config.difficulty,
      cases: this.config.cases,
      teamSize: this.config.teamSize,
      score: this.score,
      scoreBoka: this.scoreBoka,
      bestScore: this.bestScore,
      timeLeft: this.timeLeft,
      runnersSafe: this.runners.filter((r) => r.safe).length,
      runnersAlive: this.runners.filter((r) => !r.safe && !r.caught).length,
      runnersCaught: this.runners.filter((r) => r.caught).length,
      totalRunners: this.runners.length,
      totalBokas: this.bokas.length,
      currentCase: Math.min(this.config.cases, currentCase),
      dashReadyRatio,
      dashReadyRatioP2,
      outcome: this.outcome,
      winnerSide: this.winnerSide,
      eventBanner: this.eventBanner,
      roomCode: this.onlineRoomCode,
      onlinePlayerCount: this.onlinePlayerCount,
    });
  }
}
