import { pickDistractors } from '../distractors';
import type { ModeContext } from '../modes/GameMode';
import { randomInt } from '../rng';
import type { WordItem } from '../types';

export interface Choices {
  /** One word per lane, the answer included. */
  readonly items: readonly WordItem[];
  readonly correctLane: number;
}

/** Puts the answer in a random lane among distractors; null when the pool is too small. */
export function pickChoices(ctx: ModeContext, pool: readonly WordItem[], answer: WordItem): Choices | null {
  const count = ctx.rules.laneCount - 1;
  const items = pickDistractors(answer, pool, ctx.nativeLanguage, count, ctx.rng);
  if (items.length < count) return null;
  const correctLane = randomInt(ctx.rng, ctx.rules.laneCount);
  items.splice(correctLane, 0, answer);
  return { items, correctLane };
}
