import type { ModeContext } from './GameMode';
import type { Question, WordItem } from '../types';
import { pickDistractors } from '../distractors';
import { randomInt } from '../rng';

/** Items not asked recently. The window shrinks for small pools so one is always left. */
export function withoutRecent(pool: readonly WordItem[], recentItemIds: readonly string[], window: number): readonly WordItem[] {
  const size = Math.min(window, pool.length - 1);
  const recent = new Set(size > 0 ? recentItemIds.slice(-size) : []);
  return pool.filter((item) => !recent.has(item.id));
}

/** Puts the answer in a random lane among distractors; null when the pool is too small. */
export function buildQuestion(ctx: ModeContext, pool: readonly WordItem[], answer: WordItem): Question | null {
  const count = ctx.rules.laneCount - 1;
  const choices = pickDistractors(answer, pool, ctx.nativeLanguage, count, ctx.rng);
  if (choices.length < count) return null;
  const correctLane = randomInt(ctx.rng, ctx.rules.laneCount);
  choices.splice(correctLane, 0, answer);
  return {
    itemId: answer.id,
    prompt: answer.target.text,
    options: choices.map((item) => item.translations[ctx.nativeLanguage] ?? ''),
    optionPrompts: choices.map((item) => item.target.text),
    correctLane,
    hitsNeeded: ctx.rules.hitsToSelect[ctx.learning?.status(answer.id) ?? 'new'],
  };
}
