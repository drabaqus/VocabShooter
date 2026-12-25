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
  // Few, heavy shots: the player can follow each one and think in between.
  fireIntervalMs: 420,
  bulletsPerShot: 1,
  bulletSpread: 0.18,
  // Only matters when the finger stays down from the previous question.
  firstShotDelayMs: 1500,
  triggerDelayMs: 120,
  hitsToSelect: { new: 4, mistake: 4, learning: 3, strong: 2 },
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

/** 'auto' fires while the aiming finger is down; 'button' has a button of its own. */
export const FIRING_CHOICES = ['auto', 'button'] as const;
export type FiringChoice = (typeof FIRING_CHOICES)[number];
