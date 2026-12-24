import type { GameRules } from '../core/types';
import { LAYOUT, optionWidth, VIEW } from './layout';

/** Pixels per field unit: the distance an option falls before it is missed. */
export const FIELD_UNIT_PX = LAYOUT.fallBottomY - LAYOUT.fallTopY;

const LANE_COUNT = 3;

export const GAME_RULES: GameRules = {
  laneCount: LANE_COUNT,
  startLives: 3,
  baseFallMs: 11000,
  minFallMs: 6500,
  fallSpeedupMs: 120,
  pointsPerCorrect: 10,
  streakBonus: 2,
  feedbackMs: 900,
  maxTickMs: 100,
  noRepeatWindow: 8,
  fireIntervalMs: 160,
  // Only matters when the finger stays down from the previous question.
  firstShotDelayMs: 1500,
  triggerDelayMs: 120,
  hitsToSelect: 10,
  // Core works in field units; derive them from the layout so the picture and the rules agree.
  cannonPosition: (LAYOUT.cannonY - LAYOUT.fallTopY) / FIELD_UNIT_PX,
  bulletSpeed: 3.2,
  targetHalfHeight: LAYOUT.targetHeight / 2 / FIELD_UNIT_PX,
  targetHalfWidth: optionWidth(LANE_COUNT) / 2 / (VIEW.width / LANE_COUNT),
  // The top of the lanes, one option height above where options start.
  bulletExitY: -LAYOUT.targetHeight / FIELD_UNIT_PX,
  cannonSpeed: 14,
};
