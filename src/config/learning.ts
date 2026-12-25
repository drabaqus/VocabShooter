import type { LearningRules } from '../core/learning/memory';

const MINUTE_MS = 60_000;

/** On-time reviews land after about 1, 4, 16 and 64 days: a word known twice stays away for days. */
export const LEARNING_RULES: LearningRules = {
  targetRecall: 0.9,
  firstStabilityDays: 1,
  growth: 3,
  maxOverdueBoost: 2,
  lapseFactor: 0.2,
  maxStabilityDays: 365,
  knownDays: 60,
  relearnDelayMs: MINUTE_MS / 2,
  strongStabilityDays: 6,
  budStabilityDays: 2,
  newWordsPerDay: 15,
  dailyGoal: 20,
  firstShields: 1,
  daysPerShield: 5,
  maxShields: 2,
};
