import type { GameMode } from './GameMode';
import { pickDistractors, playableItems } from '../distractors';
import { randomInt } from '../rng';

/** Prompt in the taught language, answers in the player's native language. */
export const classicMode: GameMode = {
  id: 'classic',

  nextQuestion(ctx, recentItemIds) {
    const pool = playableItems(ctx.items, ctx.nativeLanguage);
    const laneCount = ctx.rules.laneCount;
    if (pool.length < laneCount) return null;

    // Shrink the window when the pool is small so a question can always be made.
    const window = Math.min(ctx.rules.noRepeatWindow, pool.length - 1);
    const recent = new Set(recentItemIds.slice(-window));
    const fresh = pool.filter((item) => !recent.has(item.id));
    const choices = fresh.length > 0 ? fresh : pool;
    const answer = choices[randomInt(ctx.rng, choices.length)];
    if (answer === undefined) return null;

    const distractors = pickDistractors(answer, pool, ctx.nativeLanguage, laneCount - 1, ctx.rng);
    if (distractors.length < laneCount - 1) return null;

    const correctLane = randomInt(ctx.rng, laneCount);
    const options = [...distractors];
    options.splice(correctLane, 0, answer.translations[ctx.nativeLanguage] ?? '');
    return { itemId: answer.id, prompt: answer.target.text, options, correctLane };
  },

  fallDurationMs(questionIndex, rules) {
    return Math.max(rules.minFallMs, rules.baseFallMs - questionIndex * rules.fallSpeedupMs);
  },

  pointsForCorrect(streak, rules) {
    return rules.pointsPerCorrect + Math.max(0, streak - 1) * rules.streakBonus;
  },
};
