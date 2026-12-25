import type { LearningRules } from '../src/core/learning/memory';

export const LEARNING: LearningRules = {
  targetRecall: 0.9,
  firstStabilityDays: 1,
  growth: 1.5,
  maxOverdueBoost: 2,
  lapseFactor: 0.2,
  maxStabilityDays: 365,
  knownDays: 60,
  relearnDelayMs: 60_000,
  strongStabilityDays: 6,
  budStabilityDays: 2,
  newWordsPerDay: 2,
  dailyGoal: 2,
  firstShields: 1,
  daysPerShield: 5,
  maxShields: 2,
};
