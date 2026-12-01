export type BugKind = 'bug' | 'regression' | 'crash';
export type PowerUpKind = 'shield' | 'rapid';
export type GameStatus = 'idle' | 'running' | 'paused' | 'over';

export interface Vec {
  x: number;
  y: number;
}

export interface Ship extends Vec {
  radius: number;
  /** -1..1, used to bank the ship while moving. */
  tilt: number;
}

export interface Bullet extends Vec {
  dead?: boolean;
}

export interface Bug extends Vec {
  kind: BugKind;
  baseX: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  phase: number;
  flash: number;
  dead?: boolean;
}

export interface PowerUp extends Vec {
  kind: PowerUpKind;
  radius: number;
  spin: number;
}

export interface Particle extends Vec {
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText extends Vec {
  text: string;
  color: string;
  life: number;
}

export interface BgStar extends Vec {
  speed: number;
  size: number;
  alpha: number;
}

export interface World {
  ship: Ship;
  bullets: Bullet[];
  bugs: Bug[];
  powerUps: PowerUp[];
  particles: Particle[];
  texts: FloatingText[];
  score: number;
  lives: number;
  wave: number;
  time: number;
  spawnTimer: number;
  fireTimer: number;
  shield: number;
  rapid: number;
  invulnerable: number;
  shake: number;
  damageFlash: number;
}

/** The slice of state React needs. Emitted only when it changes. */
export interface HudState {
  status: GameStatus;
  score: number;
  lives: number;
  wave: number;
  powerUp: PowerUpKind | null;
}
