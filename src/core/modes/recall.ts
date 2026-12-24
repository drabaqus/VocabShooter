import type { GameMode, ModeContext } from './GameMode';
import type { WordItem } from '../types';
import { playableItems } from '../distractors';
import { isDue, overdueRatio, type LearningView } from '../learning/memory';
import { randomInt } from '../rng';
import { buildQuestion, withoutRecent } from './buildQuestion';
import { classicMode } from './classic';

/** A random new word; the player's goal decides how often it comes from the goal's own words. */
function pickFresh(fresh: readonly WordItem[], { focus, rng }: ModeContext): WordItem | undefined {
  const inFocus = focus === undefined ? [] : fresh.filter((item) => focus.itemIds.has(item.id));
  const others = fresh.filter((item) => !inFocus.includes(item));
  const useFocus = inFocus.length > 0 && (others.length === 0 || rng.next() < (focus?.share ?? 0));
  const pool = useFocus ? inFocus : others;
  return pool[randomInt(rng, pool.length)];
}

/** Words about to be forgotten first, then new words up to the daily limit, then the rest. */
function chooseWord(items: readonly WordItem[], learning: LearningView, ctx: ModeContext): WordItem | undefined {
  const now = learning.now();
  const fresh: WordItem[] = [];
  let mostOverdue: WordItem | undefined;
  let highest = -Infinity;
  let anyDue = false;
  for (const item of items) {
    const record = learning.record(item.id);
    if (record === undefined) {
      fresh.push(item);
      continue;
    }
    anyDue ||= isDue(record, now);
    const ratio = overdueRatio(record, now);
    if (ratio > highest) {
      highest = ratio;
      mostOverdue = item;
    }
  }
  const mayIntroduce = fresh.length > 0 && (learning.newWordsLeft() > 0 || mostOverdue === undefined);
  return !anyDue && mayIntroduce ? pickFresh(fresh, ctx) : mostOverdue;
}

/** Classic play, but the player's memory decides which word comes next. */
export const recallMode: GameMode = {
  ...classicMode,
  id: 'recall',

  nextQuestion(ctx, recentItemIds) {
    if (ctx.learning === undefined) return classicMode.nextQuestion(ctx, recentItemIds);
    const pool = playableItems(ctx.items, ctx.nativeLanguage);
    if (pool.length < ctx.rules.laneCount) return null;
    const candidates = withoutRecent(pool, recentItemIds, ctx.rules.noRepeatWindow);
    const answer = chooseWord(candidates, ctx.learning, ctx);
    return answer === undefined ? null : buildQuestion(ctx, pool, answer);
  },
};
