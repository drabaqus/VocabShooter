import type { LearningRules } from '../core/learning/memory';

const MINUTE_MS = 60_000;

/** On-time reviews land after about 1, 2.5, 6 and 16 days. */
export const LEARNING_RULES: LearningRules = {
  targetRecall: 0.9,
  firstStabilityDays: 1,
  growth: 1.5,
  maxOverdueBoost: 2,
  lapseFactor: 0.2,
  maxStabilityDays: 365,
  relearnDelayMs: MINUTE_MS / 2,
  strongStabilityDays: 6,
  budStabilityDays: 2,
  newWordsPerDay: 15,
  dailyGoal: 20,
  firstShields: 1,
  daysPerShield: 5,
  maxShields: 2,
};
