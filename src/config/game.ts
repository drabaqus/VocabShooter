import type { GameRules, Pace } from '../core/types';
import { LAYOUT, optionWidth, VIEW } from './layout';

/** Pixels per field unit: the distance an option falls before it is missed. */
export const FIELD_UNIT_PX = LAYOUT.fallBottomY - LAYOUT.fallTopY;

const LANE_COUNT = 3;

export const GAME_RULES: GameRules = {
  laneCount: LANE_COUNT,
  wordsPerRound: 10,
  baseFallMs: 11000,
  minFallMs: 6500,
  fallSpeedupMs: 120,
  pointsPerCorrect: 10,
  streakBonus: 2,
  feedbackMs: 1300,
  mistakeFeedbackMs: 2600,
  maxTickMs: 100,
  // Short enough for a missed word to return within the same round.
  noRepeatWindow: 5,
  maxAsksPerWord: 2,
  newWordShare: 0.5,
  // Few, heavy shots: the player can follow each one and think in between. Rapid fire is bought, see upgrades.ts.
  fireIntervalMs: 420,
  bulletsPerShot: 1,
  bulletSpread: 0.18,
  // Only matters when the finger stays down from the previous question.
  firstShotDelayMs: 1500,
  triggerDelayMs: 120,
  // About as fast as a thumb can tap; a better cannon keeps up with the fastest ones.
  tapIntervalMs: 160,
  waitingTaps: 2,
  firstTapDelayMs: 300,
  // Never one: a stray shot must not answer.
  hitsToSelect: { new: 3, mistake: 3, learning: 2, strong: 2 },
  // Core works in field units; derive them from the layout so the picture and the rules agree.
  cannonPosition: (LAYOUT.cannonY - LAYOUT.fallTopY) / FIELD_UNIT_PX,
  bulletSpeed: 3.2,
  targetHalfHeight: LAYOUT.targetHeight / 2 / FIELD_UNIT_PX,
  targetHalfWidth: optionWidth(LANE_COUNT) / 2 / (VIEW.width / LANE_COUNT),
  // The top of the lanes, one option height above where options start.
  bulletExitY: -LAYOUT.targetHeight / FIELD_UNIT_PX,
  cannonSpeed: 14,
};

interface Speed extends Pace {
  /** On the button in the game. */
  readonly icon: string;
}

/** Order is the order in the settings and of the button in the game. */
export const SPEEDS = {
  slow: { icon: '🐢', fallTime: 1.4, shotTime: 1.35 },
  normal: { icon: '🐘', fallTime: 1, shotTime: 1 },
  fast: { icon: '🐇', fallTime: 0.7, shotTime: 0.75 },
} as const satisfies Record<string, Speed>;

export type GameSpeed = keyof typeof SPEEDS;
export const GAME_SPEEDS = Object.keys(SPEEDS) as GameSpeed[];
export const DEFAULT_SPEED: GameSpeed = 'normal';

export const nextSpeed = (speed: GameSpeed): GameSpeed => GAME_SPEEDS[(GAME_SPEEDS.indexOf(speed) + 1) % GAME_SPEEDS.length] ?? DEFAULT_SPEED;

interface Firing {
  /** Two buttons below the field: one steers, one fires. */
  readonly hasPanel: boolean;
  /** What a finger on the field does besides aiming: nothing, a shot at once and more while it stays, or only shots while it stays. */
  readonly field: 'aim' | 'tap' | 'hold';
  /** Factor on the time an option falls: two thumbs have more to do. */
  readonly fallTime: number;
}

/** Ways to fire. Order is the order in the settings; each has a guide of the same name in guides.ts. */
export const FIRING = {
  buttons: { hasPanel: true, field: 'aim', fallTime: 1.2 },
  tap: { hasPanel: false, field: 'tap', fallTime: 1 },
  hold: { hasPanel: false, field: 'hold', fallTime: 1 },
} as const satisfies Record<string, Firing>;

export type FiringChoice = keyof typeof FIRING;
export const FIRING_CHOICES = Object.keys(FIRING) as FiringChoice[];
export const DEFAULT_FIRING: FiringChoice = 'buttons';

/** The player's speed, as it is for this way to fire. */
export const paceOf = (speed: GameSpeed, firing: FiringChoice): Pace => ({ ...SPEEDS[speed], fallTime: SPEEDS[speed].fallTime * FIRING[firing].fallTime });

/** Where the fire button is; the other thumb steers. */
export const FIRE_SIDES = ['left', 'right'] as const;
export type FireSide = (typeof FIRE_SIDES)[number];

export const VIBRATION_CHOICES = ['on', 'off'] as const;
export type VibrationChoice = (typeof VIBRATION_CHOICES)[number];
/** Short enough to feel like a click. */
export const SHOT_PULSE_MS = 12;
