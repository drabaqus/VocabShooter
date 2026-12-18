import type { GameRules } from '../core/types';
import { LAYOUT } from './layout';

/** Pixels per field unit: the distance an option falls before it is missed. */
export const FIELD_UNIT_PX = LAYOUT.fallBottomY - LAYOUT.fallTopY;

export const GAME_RULES: GameRules = {
  laneCount: 3,
  startLives: 3,
  baseFallMs: 7000,
  minFallMs: 3200,
  fallSpeedupMs: 150,
  pointsPerCorrect: 10,
  streakBonus: 2,
  feedbackMs: 700,
  maxTickMs: 100,
  noRepeatWindow: 8,
  fireIntervalMs: 100,
  firstShotDelayMs: 500,
  hitsToSelect: 10,
  // Core works in field units; derive them from the layout so the picture and the rules agree.
  cannonPosition: (LAYOUT.cannonY - LAYOUT.fallTopY) / FIELD_UNIT_PX,
  bulletSpeed: 3.2,
  targetHalfHeight: LAYOUT.targetHeight / 2 / FIELD_UNIT_PX,
};
