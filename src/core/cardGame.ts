import { isDue, type LearningView } from './learning/memory';
import { shuffle, type Rng } from './rng';
import type { WordItem } from './types';

/** Points of the card games; values live in src/config. */
export interface CardScoring {
  readonly points: number;
  /** Extra points for every right answer in a row before this one, up to `maxStreak` of them. */
  readonly streakPoints: number;
  readonly maxStreak: number;
}

/** How a card game ended. */
export interface CardGameOver {
  readonly type: 'gameOver';
  readonly score: number;
  readonly correct: number;
  readonly answered: number;
}

export function pointsFor(streak: number, { points, streakPoints, maxStreak }: CardScoring): number {
  return points + Math.min(streak, maxStreak) * streakPoints;
}

/** Words the player has met, those due for review first, otherwise in random order. */
export function knownWords(items: readonly WordItem[], learning: LearningView, rng: Rng): WordItem[] {
  const now = learning.now();
  return shuffle(rng, items).flatMap((item) => {
    const record = learning.record(item.id);
    return record === undefined ? [] : [{ item, due: isDue(record, now) }];
  }).sort((a, b) => Number(b.due) - Number(a.due)).map(({ item }) => item);
}
