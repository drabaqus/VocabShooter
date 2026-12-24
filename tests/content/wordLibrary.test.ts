import { describe, expect, it } from 'vitest';
import { BASE_GOAL, GOAL_IDS } from '../../src/config/goals';
import { bundledPackSources } from '../../src/content/bundled';
import { loadPacks } from '../../src/content/loadPacks';
import { WordLibrary } from '../../src/content/WordLibrary';
import type { CefrLevel, WordPack } from '../../src/core/types';
import { item } from '../helpers';

const pack = (id: string, level: CefrLevel, topics: string[], ids: string[]): WordPack => ({
  schemaVersion: 1, id, targetLanguage: 'en', level, topics, items: ids.map((i) => item(i, `fa-${i}`)),
});
const ids = (items: readonly { id: string }[]) => items.map((i) => i.id);

describe('WordLibrary', () => {
  const library = new WordLibrary([
    pack('core', 'A1', ['daily-life'], ['a', 'b', 'c']),
    pack('office', 'A1', ['work'], ['d']),
    pack('small', 'B1', ['daily-life'], ['e']),
  ], 'fa', ['everyday', 'work', 'travel'], 'everyday', 3);

  it('adds goal words to the base words of a level', () => {
    expect(ids(library.words('A1', 'everyday'))).toEqual(['a', 'b', 'c']);
    expect(ids(library.words('A1', 'work'))).toEqual(['a', 'b', 'c', 'd']);
    expect(ids(library.goalWords('A1', 'work'))).toEqual(['d']);
    expect(library.allWords()).toHaveLength(5);
  });

  it('knows which goals have words and which levels are playable', () => {
    expect([library.hasGoalWords('work'), library.hasGoalWords('travel')]).toEqual([true, false]);
    expect(library.levels).toEqual(['A1']);
  });

  it('finds the words of a plot up to a level', () => {
    const plots = new WordLibrary([
      pack('a1', 'A1', [], ['a', 'b', 'c']), pack('a2', 'A2', [], ['d', 'e', 'f']),
      pack('w1', 'A1', ['work', 'travel'], ['g']), pack('w2', 'A2', ['work'], ['h']),
    ], 'fa', ['everyday', 'work', 'travel'], 'everyday', 3);
    expect(ids(plots.plotWords('everyday'))).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(ids(plots.plotWords('work'))).toEqual(['g', 'h']);
    expect(ids(plots.plotWords('work', 'A1'))).toEqual(['g']);
    expect(ids(plots.plotWords('travel'))).toEqual(['g']);
  });

  it('gives every bundled goal enough words for a round on its plot from the first level on', () => {
    const bundled = new WordLibrary(loadPacks(bundledPackSources, () => undefined), 'fa', GOAL_IDS, BASE_GOAL, 3);
    for (const goal of GOAL_IDS) expect(bundled.plotWords(goal, bundled.levels[0]).length).toBeGreaterThanOrEqual(10);
  });

  it('has no two words with the same meaning among the bundled words of a level', () => {
    const bundled = new WordLibrary(loadPacks(bundledPackSources, () => undefined), 'fa', GOAL_IDS, BASE_GOAL, 3);
    for (const level of bundled.levels) {
      for (const goal of GOAL_IDS) {
        const meanings = bundled.words(level, goal).map((i) => i.translations['fa']);
        expect(new Set(meanings).size).toBe(meanings.length);
      }
    }
  });
});
