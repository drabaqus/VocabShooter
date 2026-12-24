import type { LearningView, WordRecord } from './memory';

const mistakeShare = ({ lapses, correct }: WordRecord): number => lapses / Math.max(1, lapses + correct);

/**
 * The words this player finds hardest: those last answered wrong, then those most often
 * wrong, then those closest to being forgotten. Words never answered are left out.
 */
export function hardestWords(itemIds: readonly string[], learning: LearningView, count: number): string[] {
  return itemIds
    .flatMap((id) => {
      const record = learning.record(id);
      return record === undefined ? [] : [{ id, record }];
    })
    .sort((a, b) =>
      Number(a.record.lastCorrect) - Number(b.record.lastCorrect)
      || mistakeShare(b.record) - mistakeShare(a.record)
      || a.record.stabilityDays - b.record.stabilityDays)
    .slice(0, count)
    .map(({ id }) => id);
}
