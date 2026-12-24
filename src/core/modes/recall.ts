import type { GameMode } from './GameMode';
import type { WordItem } from '../types';
import { playableItems } from '../distractors';
import { isDue, overdueRatio, type LearningView } from '../learning/memory';
import { randomInt, type Rng } from '../rng';
import { buildQuestion, withoutRecent } from './buildQuestion';
import { classicMode } from './classic';

/** Words about to be forgotten first, then new words up to the daily limit, then the rest. */
function chooseWord(items: readonly WordItem[], learning: LearningView, rng: Rng): WordItem | undefined {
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
  return !anyDue && mayIntroduce ? fresh[randomInt(rng, fresh.length)] : mostOverdue;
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
    const answer = chooseWord(candidates, ctx.learning, ctx.rng);
    return answer === undefined ? null : buildQuestion(ctx, pool, answer);
  },
};
