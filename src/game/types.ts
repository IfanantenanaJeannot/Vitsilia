export type Language = 'mg' | 'fr';

export type TerrainTheme = 'antsaha' | 'antanana';

export type PlayerRole = 'enjehana' | 'boka';

export type PlayMode = 'solo' | 'local' | 'online';

export type Difficulty = 'mora' | 'antonony' | 'sarotra';

export type CaseCount = 4 | 6;

export type TeamSize = 2 | 3 | 4 | 5;

export type ScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type GenderVariant = 'girl' | 'boy';

export type GameOutcome = 'win' | 'caught' | 'timeout' | 'escaped';

export interface GameConfig {
  terrain: TerrainTheme;
  role: PlayerRole;
  playMode: PlayMode;
  difficulty: Difficulty;
  cases: CaseCount;
  teamSize: TeamSize;
}

export interface CourtLayout {
  orientation: 'horizontal' | 'vertical';
  worldW: number;
  worldH: number;
  /** Full court frame including FIAINGANA & FAHATONGAVANA zones */
  courtX: number;
  courtY: number;
  courtW: number;
  courtH: number;
  /** Active play area divided into `cases` equal bands */
  playX: number;
  playY: number;
  playW: number;
  playH: number;
  caseSize: number;
  cases: CaseCount;
  startSize: number;
  finishSize: number;
  /** Coordinate (x on horizontal, y on vertical) of divider lines 0..cases */
  lineCoords: number[];
  /** Coordinate (y on horizontal, x on vertical) of the central forward/backward spine line */
  spineCoord: number;
}

export interface RunnerEntity {
  id: string;
  name: string;
  gender: GenderVariant;
  isPlayer: boolean;
  ownerId?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  skinTone: string;
  jerseyColor: string;
  dashTimer: number;
  dashCooldown: number;
  safe: boolean;
  caught: boolean;
  highestCase: number;
  animPhase: number;
  stumbleTimer: number;
}

export interface BokaEntity {
  id: string;
  name: string;
  gender: GenderVariant;
  isPlayer: boolean;
  ownerId?: string;
  /** 'cross' = guards a divider line between cases; 'spine' = patrols forward/backward along the central line */
  axis: 'cross' | 'spine';
  /** Index into layout.lineCoords (1..cases dividers, clamped strictly ON the line!) */
  lineIndex: number;
  /** Target divider line index when relocating/turning via the central spine line */
  targetLineIndex: number | null;
  /** True when a cross-line Boka is heading to the spine intersection to switch onto the central spine line */
  targetSpine: boolean;
  /** Cooldown (seconds) before voluntary cooperative axis switches */
  retargetCooldown: number;
  x: number;
  y: number;
  /** Velocity strictly along the line axis */
  speedAlongLine: number;
  radius: number;
  skinTone: string;
  dashTimer: number;
  dashCooldown: number;
  animPhase: number;
  patrolDir: 1 | -1;
}

export interface AmbientCritter {
  kind: 'maki' | 'omby' | 'akoho' | 'gana';
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  scale: number;
  flip: number;
  phase: number;
  speed: number;
  color: string;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  playMode: PlayMode;
  role: PlayerRole;
  difficulty: Difficulty;
  terrain: TerrainTheme;
  cases: CaseCount;
  teamSize: TeamSize;
  score: number;
  scoreBoka?: number;
  bestScore: number;
  timeLeft: number;
  runnersSafe: number;
  runnersAlive: number;
  runnersCaught: number;
  totalRunners: number;
  totalBokas: number;
  currentCase: number;
  dashReadyRatio: number;
  dashReadyRatioP2?: number;
  outcome: GameOutcome | null;
  winnerSide?: PlayerRole | null;
  eventBanner: string | null;
  roomCode?: string | null;
  onlinePlayerCount?: number;
}
