import type { GameRules } from '../core/types';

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
};
