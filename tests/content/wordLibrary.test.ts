import { describe, expect, it } from 'vitest';
import { BASE_GOAL, GOAL_IDS } from '../../src/config/goals';
import { bundledPackSources } from '../../src/content/bundled';
import { loadPacks } from '../../src/content/loadPacks';
import { taughtLanguages } from '../../src/content/taughtLanguages';
import { WordLibrary } from '../../src/content/WordLibrary';
import type { CefrLevel, WordPack } from '../../src/core/types';
import { item } from '../helpers';

const pack = (id: string, level: CefrLevel, topics: string[], ids: string[]): WordPack => ({
  schemaVersion: 1, id, targetLanguage: 'en', level, topics, items: ids.map((i) => item(i, `fa-${i}`)),
});
const bundledPacks = loadPacks(bundledPackSources, () => undefined);
const bundledLibrary = (code: string) => new WordLibrary(bundledPacks.filter((p) => p.targetLanguage === code), 'fa', GOAL_IDS, BASE_GOAL, 3);
const bundledLanguages = taughtLanguages(bundledPacks, 'fa', GOAL_IDS, BASE_GOAL, 3);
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

  it('gives every goal of English enough words for a round on its plot from the first level on', () => {
    const bundled = bundledLibrary('en');
    for (const goal of GOAL_IDS) expect(bundled.plotWords(goal, bundled.levels[0]).length).toBeGreaterThanOrEqual(10);
  });

  it.each(bundledLanguages)('has no two words with the same meaning in a bundled level of %s', (code) => {
    const bundled = bundledLibrary(code);
    for (const level of bundled.levels) {
      for (const goal of GOAL_IDS) {
        const meanings = bundled.words(level, goal).map((i) => i.translations['fa']);
        expect(new Set(meanings).size).toBe(meanings.length);
      }
    }
  });
});

describe('taughtLanguages', () => {
  const taught = (code: string, count: number): WordPack => ({ ...pack(`${code}-a1`, 'A1', [], Array.from({ length: count }, (_, i) => `${code}${i}`)), targetLanguage: code });
  const languages = (packs: WordPack[], native = 'fa') => taughtLanguages(packs, native, GOAL_IDS, BASE_GOAL, 3);

  it('lists languages that fill at least one level', () => {
    expect(languages([taught('en', 3), taught('es', 3), taught('fi', 2)])).toEqual(['en', 'es']);
  });

  it('leaves out languages without translations for the player, and their own language', () => {
    expect(languages([taught('en', 3), taught('fa', 3)])).toEqual(['en']);
    expect(languages([taught('en', 3)], 'ar')).toEqual([]);
  });

  it('offers English for Persian speakers', () => {
    expect(bundledLanguages).toContain('en');
  });
});
