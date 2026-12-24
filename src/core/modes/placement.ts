import type { GameMode } from './GameMode';
import type { WordItem } from '../types';
import { randomInt } from '../rng';
import { buildQuestion } from './buildQuestion';
import { classicMode } from './classic';

/**
 * Asks a few words of each level, easiest first. Not in the registry, because it needs the
 * words per level and remembers what it has asked: create one for every test.
 */
export function createPlacementMode(levels: ReadonlyArray<readonly WordItem[]>, wordsPerLevel: number): GameMode {
  const asked = new Set<string>();
  return {
    ...classicMode,
    id: 'placement',
    nextQuestion(ctx) {
      const pool = levels[Math.floor(asked.size / wordsPerLevel)];
      if (pool === undefined) return null;
      const fresh = pool.filter((item) => !asked.has(item.id));
      const answer = fresh[randomInt(ctx.rng, fresh.length)];
      if (answer === undefined) return null;
      asked.add(answer.id);
      return buildQuestion(ctx, pool, answer);
    },
  };
}

/** Index of the first level the player does not know well yet, or the last one. */
export function placedLevel(answers: readonly boolean[], wordsPerLevel: number, levelCount: number, passShare: number): number {
  for (let level = 0; level < levelCount; level++) {
    const correct = answers.slice(level * wordsPerLevel, (level + 1) * wordsPerLevel).filter(Boolean).length;
    if (correct / wordsPerLevel < passShare) return level;
  }
  return Math.max(0, levelCount - 1);
}
