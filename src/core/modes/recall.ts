import type { GameMode, ModeContext } from './GameMode';
import type { WordItem } from '../types';
import { playableItems } from '../distractors';
import { isDue, overdueRatio, type LearningView } from '../learning/memory';
import { randomInt } from '../rng';
import { buildQuestion } from '../questions';
import { askable, withoutRecent } from './candidates';
import { classicMode } from './classic';

/** A random new word; the player's goal decides how often it comes from the goal's own words. */
function pickFresh(fresh: readonly WordItem[], { focus, rng }: ModeContext): WordItem | undefined {
  const inFocus = focus === undefined ? [] : fresh.filter((item) => focus.itemIds.has(item.id));
  const others = fresh.filter((item) => !inFocus.includes(item));
  const useFocus = inFocus.length > 0 && (others.length === 0 || rng.next() < (focus?.share ?? 0));
  const pool = useFocus ? inFocus : others;
  return pool[randomInt(rng, pool.length)];
}

/**
 * Words about to be forgotten first, then new words up to the daily limit, then known words
 * this round has not asked yet. A round never fills up with repeats: more new words are better.
 */
function chooseWord(items: readonly WordItem[], asked: readonly string[], learning: LearningView, ctx: ModeContext): WordItem | undefined {
  const now = learning.now();
  const fresh: WordItem[] = [];
  const due: WordItem[] = [];
  const rested: WordItem[] = [];
  for (const item of items) {
    const record = learning.record(item.id);
    if (record === undefined) fresh.push(item);
    else if (isDue(record, now)) due.push(item);
    else if (!asked.includes(item.id)) rested.push(item);
  }
  const mostOverdue = (words: readonly WordItem[]): WordItem | undefined => {
    let best: WordItem | undefined;
    let highest = -Infinity;
    for (const word of words) {
      const record = learning.record(word.id);
      const ratio = record === undefined ? -Infinity : overdueRatio(record, now);
      if (ratio > highest) [best, highest] = [word, ratio];
    }
    return best;
  };
  if (due.length > 0) return mostOverdue(due);
  if (fresh.length > 0 && learning.newWordsLeft() > 0) return pickFresh(fresh, ctx);
  return mostOverdue(rested) ?? pickFresh(fresh, ctx);
}

/** Classic play, but the player's memory decides which word comes next. */
export const recallMode: GameMode = {
  ...classicMode,
  id: 'recall',

  nextQuestion(ctx, askedItemIds) {
    if (ctx.learning === undefined) return classicMode.nextQuestion(ctx, askedItemIds);
    const pool = playableItems(ctx.items, ctx.nativeLanguage);
    if (pool.length < ctx.rules.laneCount) return null;
    const candidates = withoutRecent(askable(ctx, pool), askedItemIds, ctx.rules.noRepeatWindow);
    const timesAsked = (id: string): number => askedItemIds.filter((asked) => asked === id).length;
    const allowed = candidates.filter((item) => timesAsked(item.id) < ctx.rules.maxAsksPerWord);
    // Only a tiny pool runs out of words; then repeating beats ending the round.
    const answer = chooseWord(allowed, askedItemIds, ctx.learning, ctx) ?? candidates[randomInt(ctx.rng, candidates.length)];
    return answer === undefined ? null : buildQuestion(ctx, pool, answer);
  },
};
