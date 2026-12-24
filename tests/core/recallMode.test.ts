import { describe, expect, it } from 'vitest';
import { DAY_MS, type LearningView, type WordRecord } from '../../src/core/learning/memory';
import { getGameMode } from '../../src/core/modes';
import { recallMode } from '../../src/core/modes/recall';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, RULES } from '../helpers';

const NOW = 100 * DAY_MS;
const seen = (daysAgo: number, dueInDays: number): WordRecord => ({
  firstSeen: 0, lastSeen: NOW - daysAgo * DAY_MS, dueAt: NOW + dueInDays * DAY_MS, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true,
});

function ask(records: Record<string, WordRecord>, newWordsLeft: number, recent: string[] = [], seed = 1) {
  const learning: LearningView = { now: () => NOW, record: (id) => records[id], newWordsLeft: () => newWordsLeft };
  return recallMode.nextQuestion({ items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(seed), learning }, recent)?.itemId;
}

describe('recall mode', () => {
  const records = { apple: seen(1, 5), cat: seen(2, -1), dog: seen(9, -8) };

  it('is registered', () => expect(getGameMode('recall')).toBe(recallMode));

  it('asks the most overdue word first', () => {
    expect(ask(records, 5)).toBe('dog');
    expect(ask(records, 5, ['dog'])).toBe('cat');
  });

  it('introduces a new word when nothing is due', () => {
    for (let seed = 0; seed < 10; seed++) expect(ask({ apple: seen(1, 5) }, 1, [], seed)).not.toBe('apple');
  });

  it('practises known words once the daily limit of new words is used up', () => {
    expect(ask({ apple: seen(1, 5) }, 0)).toBe('apple');
  });

  it('still finds a word for a beginner over the limit, and without a memory', () => {
    expect(ask({}, 0)).toBeDefined();
    const ctx = { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(1) };
    expect(recallMode.nextQuestion(ctx, [])).not.toBeNull();
    expect(recallMode.nextQuestion({ ...ctx, items: ITEMS.slice(0, 2) }, [])).toBeNull();
  });
});
