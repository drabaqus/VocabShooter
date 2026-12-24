import type { GameMode } from './GameMode';
import { playableItems } from '../distractors';
import { randomInt } from '../rng';
import { buildQuestion } from '../questions';
import { askable, withoutRecent } from './candidates';

/** Prompt in the taught language, answers in the player's native language. */
export const classicMode: GameMode = {
  id: 'classic',

  nextQuestion(ctx, askedItemIds) {
    const pool = playableItems(ctx.items, ctx.nativeLanguage);
    if (pool.length < ctx.rules.laneCount) return null;
    const choices = withoutRecent(askable(ctx, pool), askedItemIds, ctx.rules.noRepeatWindow);
    const answer = choices[randomInt(ctx.rng, choices.length)];
    return answer === undefined ? null : buildQuestion(ctx, pool, answer);
  },

  fallDurationMs(questionIndex, rules) {
    return Math.max(rules.minFallMs, rules.baseFallMs - questionIndex * rules.fallSpeedupMs);
  },

  pointsForCorrect(streak, rules) {
    return rules.pointsPerCorrect + Math.max(0, streak - 1) * rules.streakBonus;
  },
};
