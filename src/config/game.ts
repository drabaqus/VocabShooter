import type { GameRules } from '../core/types';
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
  fireIntervalMs: 160,
  bulletsPerShot: 1,
  bulletSpread: 0.14,
  // Only matters when the finger stays down from the previous question.
  firstShotDelayMs: 1500,
  triggerDelayMs: 120,
  hitsToSelect: { new: 10, mistake: 10, learning: 8, strong: 5 },
  // Core works in field units; derive them from the layout so the picture and the rules agree.
  cannonPosition: (LAYOUT.cannonY - LAYOUT.fallTopY) / FIELD_UNIT_PX,
  bulletSpeed: 3.2,
  targetHalfHeight: LAYOUT.targetHeight / 2 / FIELD_UNIT_PX,
  targetHalfWidth: optionWidth(LANE_COUNT) / 2 / (VIEW.width / LANE_COUNT),
  // The top of the lanes, one option height above where options start.
  bulletExitY: -LAYOUT.targetHeight / FIELD_UNIT_PX,
  cannonSpeed: 14,
};

/** How long options take to fall, compared with normal. Order is the order in the settings. */
const FALL_TIME_SCALE = { slow: 1.4, normal: 1, fast: 0.7 } as const;

export type GameSpeed = keyof typeof FALL_TIME_SCALE;
export const GAME_SPEEDS = ['slow', 'normal', 'fast'] as const satisfies readonly GameSpeed[];
export const DEFAULT_SPEED: GameSpeed = 'normal';

export function rulesForSpeed(speed: GameSpeed, changes: Partial<GameRules> = {}): GameRules {
  const scale = FALL_TIME_SCALE[speed];
  const rules = { ...GAME_RULES, ...changes };
  return { ...rules, baseFallMs: rules.baseFallMs * scale, minFallMs: rules.minFallMs * scale };
}
