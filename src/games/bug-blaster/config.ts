import type { BugKind, PowerUpKind } from './types';

/** All gameplay tuning lives here, so balancing never touches engine code. */
export const CONFIG = {
  /** Fixed simulation step (s) keeps physics identical at 60 Hz and 144 Hz. */
  step: 1 / 120,
  /** Clamp for long frames (tab switches) so the sim never "teleports". */
  maxFrame: 0.1,
  lives: 3,
  waveSeconds: 18,
  ship: { speed: 460, radius: 16, bottomOffset: 52, fireCooldown: 0.2, rapidCooldown: 0.085, invulnerableFor: 1.5 },
  bullet: { speed: 720, radius: 3 },
  spawn: { initialInterval: 1.05, minInterval: 0.3, rampPerSecond: 0.011 },
  /** Bug speed multiplier added per wave. */
  speedRampPerWave: 0.08,
  powerUp: { dropChance: 0.09, radius: 12, speed: 95, duration: 7 },
} as const;

interface BugSpec {
  label: string;
  radius: number;
  hp: number;
  speed: readonly [number, number];
  score: number;
  unlockWave: number;
  weight: number;
}

export const BUGS: Record<BugKind, BugSpec> = {
  bug: { label: 'Bug', radius: 13, hp: 1, speed: [70, 115], score: 10, unlockWave: 1, weight: 6 },
  regression: { label: 'Regression (zig-zags)', radius: 11, hp: 1, speed: [105, 150], score: 20, unlockWave: 2, weight: 3 },
  crash: { label: 'Crash (3 hits)', radius: 20, hp: 3, speed: [42, 70], score: 40, unlockWave: 3, weight: 2 },
};

export const POWER_UPS: Record<PowerUpKind, { label: string; badge: string }> = {
  shield: { label: 'Unit tests: shield', badge: 'UT' },
  rapid: { label: 'CI pipeline: rapid fire', badge: 'CI' },
};

/** The arcade screen is always dark, so the game uses its own neon palette. */
export const COLORS = {
  bg: '#060915',
  ship: '#3ee6c5',
  flame: '#ffc861',
  bullet: '#bafff2',
  bug: '#ff5cc8',
  regression: '#ffc861',
  crash: '#ff6b7a',
  shield: '#8b93ff',
  rapid: '#3ee6c5',
  text: '#e8eaff',
  muted: 'rgba(160, 167, 207, 0.55)',
  danger: '255, 80, 100',
  star: '232, 236, 255',
} as const;
