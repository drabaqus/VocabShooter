import { describe, expect, it } from 'vitest';
import { DAY_MS, wordStatus, type LearningView, type WordRecord } from '../../src/core/learning/memory';
import { getGameMode } from '../../src/core/modes';
import { recallMode } from '../../src/core/modes/recall';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, RULES } from '../helpers';
import { LEARNING } from '../learningRules';

const NOW = 100 * DAY_MS;
const seen = (daysAgo: number, dueInDays: number): WordRecord => ({
  firstSeen: 0, lastSeen: NOW - daysAgo * DAY_MS, dueAt: NOW + dueInDays * DAY_MS, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true,
});

function question(records: Record<string, WordRecord>, newWordsLeft: number, recent: string[] = [], seed = 1) {
  const learning: LearningView = {
    now: () => NOW,
    record: (id) => records[id],
    status: (id) => records[id] && wordStatus(records[id], LEARNING),
    newWordsLeft: () => newWordsLeft,
  };
  return recallMode.nextQuestion({ items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(seed), learning }, recent);
}

const ask = (...args: Parameters<typeof question>) => question(...args)?.itemId;

describe('recall mode', () => {
  const records = { apple: seen(1, 5), cat: seen(2, -1), dog: seen(9, -8) };

  it('is registered', () => expect(getGameMode('recall')).toBe(recallMode));

  it('asks the most overdue word first', () => {
    expect(ask(records, 5)).toBe('dog');
    expect(ask(records, 5, ['dog'])).toBe('cat');
  });

  it('asks for fewer hits the better the word is known', () => {
    const hits = (record?: WordRecord) => question(record ? { apple: record } : {}, record ? 0 : 1)?.hitsNeeded;
    const known = seen(2, -1);
    expect(hits()).toBe(RULES.hitsToSelect.new);
    expect(hits({ ...known, lastCorrect: false })).toBe(RULES.hitsToSelect.mistake);
    expect(hits(known)).toBe(RULES.hitsToSelect.learning);
    expect(hits({ ...known, stabilityDays: LEARNING.strongStabilityDays })).toBe(RULES.hitsToSelect.strong);
  });

  it('introduces a new word when nothing is due', () => {
    for (let seed = 0; seed < 10; seed++) expect(ask({ apple: seen(1, 5) }, 1, [], seed)).not.toBe('apple');
  });

  it('takes the agreed share of new words from the goal', () => {
    const itemIds = new Set(['run', 'eat']);
    const learning: LearningView = { now: () => NOW, record: () => undefined, status: () => undefined, newWordsLeft: () => 5 };
    const share = (value: number) => {
      const ctx = { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(3), learning, focus: { itemIds, share: value } };
      return Array.from({ length: 400 }, () => itemIds.has(recallMode.nextQuestion(ctx, [])!.itemId)).filter(Boolean).length / 400;
    };
    expect(share(1)).toBe(1);
    expect(share(0)).toBe(0);
    expect(share(0.6)).toBeCloseTo(0.6, 1);
  });

  it('brings more new words rather than one the player just knew, even over the daily number', () => {
    for (let seed = 0; seed < 10; seed++) expect(ask({ apple: seen(0, 1) }, 0, [], seed)).not.toBe('apple');
    const all = Object.fromEntries(ITEMS.map(({ id }) => [id, seen(1, 5)]));
    expect(ask({ ...all, dog: seen(4, 1) }, 0)).toBe('dog');
  });

  it('lets reviews and new words take turns, up to the daily number', () => {
    const share = (left: number): number => {
      const learning: LearningView = { now: () => NOW, record: (id) => ({ cat: seen(2, -1) })[id], status: () => undefined, newWordsLeft: () => left };
      const ctx = { items: ITEMS, nativeLanguage: 'fa', rules: { ...RULES, newWordShare: 0.5 }, rng: createSeededRng(5), learning };
      return Array.from({ length: 400 }, () => recallMode.nextQuestion(ctx, [])!.itemId === 'cat').filter(Boolean).length / 400;
    };
    expect(share(5)).toBeCloseTo(0.5, 1);
    expect(share(0)).toBe(1);
  });

  it('brings a word missed in this round back before anything else', () => {
    const records = { cat: seen(9, -8), dog: { ...seen(0, -0.001), lastCorrect: false } };
    expect(ask(records, 5, ['dog', 'run', 'eat'])).toBe('dog');
  });

  it('asks a word at most twice in a round, even one that stays wrong', () => {
    const wrong = { ...seen(2, -1), lastCorrect: false };
    expect(ask({ cat: wrong }, 5, ['cat', 'run', 'eat'])).toBe('cat');
    for (let seed = 0; seed < 10; seed++) expect(ask({ cat: wrong }, 5, ['cat', 'run', 'eat', 'cat', 'dog', 'run', 'eat'], seed)).not.toBe('cat');
  });

  it('goes over the daily limit rather than repeat known words within a round', () => {
    const known = { apple: seen(1, 5), cat: seen(1, 5), dog: seen(1, 5) };
    expect(['banana', 'orange', 'run', 'eat']).toContain(ask(known, 0, ['apple', 'cat', 'dog']));
  });

  it('repeats only when a tiny pool leaves nothing else', () => {
    const all = Object.fromEntries(ITEMS.map(({ id }) => [id, seen(1, 5)]));
    const twice = [...ITEMS, ...ITEMS].map(({ id }) => id);
    expect(ask(all, 0, twice)).toBeDefined();
  });

  it('still finds a word for a beginner over the limit, and without a memory', () => {
    expect(ask({}, 0)).toBeDefined();
    const ctx = { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(1) };
    expect(recallMode.nextQuestion(ctx, [])).not.toBeNull();
    expect(recallMode.nextQuestion({ ...ctx, items: ITEMS.slice(0, 2) }, [])).toBeNull();
  });
});
