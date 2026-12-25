import { describe, expect, it } from 'vitest';
import { knowWord, DAY_MS, isDue, overdueRatio, recallChance, reviewWord, wordStatus } from '../../../src/core/learning/memory';
import { LEARNING as R } from '../../learningRules';

describe('word memory', () => {
  const first = reviewWord(undefined, true, 0, R);

  it('starts certain and falls to the target recall when due', () => {
    expect(recallChance(first, 0, R)).toBe(1);
    expect(recallChance(first, first.dueAt, R)).toBeCloseTo(R.targetRecall);
    expect(isDue(first, first.dueAt - 1)).toBe(false);
    expect(isDue(first, first.dueAt)).toBe(true);
  });

  it('spaces on-time reviews further apart until the word is strong', () => {
    let record = first;
    const intervals: number[] = [];
    for (let i = 0; i < 4; i++) {
      intervals.push(record.stabilityDays);
      record = reviewWord(record, true, record.dueAt, R);
    }
    expect(intervals.map((d) => Math.round(d * 100) / 100)).toEqual([1, 2.5, 6.25, 15.63]);
    expect(wordStatus(first, R)).toBe('learning');
    expect(wordStatus(record, R)).toBe('strong');
  });

  it('gains almost nothing from cramming', () => {
    let record = first;
    for (let i = 1; i <= 20; i++) record = reviewWord(record, true, i * 10_000, R);
    expect(record.stabilityDays).toBeLessThan(1.05);
  });

  it('weakens a forgotten word and brings it back soon', () => {
    const strong = { ...first, stabilityDays: 20, dueAt: 20 * DAY_MS };
    const lapsed = reviewWord(strong, false, DAY_MS, R);
    expect(lapsed.stabilityDays).toBe(4);
    expect(lapsed.dueAt).toBe(DAY_MS + R.relearnDelayMs);
    expect(lapsed.lapses).toBe(1);
    expect(reviewWord(lapsed, true, lapsed.dueAt, R).stabilityDays).toBeCloseTo(4, 1);
  });

  it('counts answers and calls a word a mistake until it is right again', () => {
    const wrong = reviewWord({ ...first, stabilityDays: 100 }, false, 1000, R);
    expect(wrong).toMatchObject({ correct: 1, lapses: 1 });
    expect(wordStatus(wrong, R)).toBe('mistake');
    const right = reviewWord(wrong, true, 2000, R);
    expect(right).toMatchObject({ correct: 2, lapses: 1 });
    expect(wordStatus(right, R)).toBe('strong');
  });

  it('handles a word that was wrong the first time and a clock set back', () => {
    const wrong = reviewWord(undefined, false, 1000, R);
    expect(recallChance(wrong, 1000, R)).toBe(0);
    expect(reviewWord(wrong, true, 2000, R).stabilityDays).toBe(1);
    expect(recallChance({ ...first, lastSeen: 5000 }, 0, R)).toBe(1);
  });

  it('caps stability and measures how late a review is', () => {
    const old = { ...first, stabilityDays: 300, dueAt: 300 * DAY_MS };
    expect(reviewWord(old, true, 900 * DAY_MS, R).stabilityDays).toBe(R.maxStabilityDays);
    expect(overdueRatio(first, 2 * DAY_MS)).toBe(2);
  });
});

describe('a word the player says they know', () => {
  it('is strong and stays away for a long time, without counting as an answer', () => {
    const known = knowWord(undefined, 0, R);
    expect(wordStatus(known, R)).toBe('strong');
    expect(isDue(known, 59 * DAY_MS)).toBe(false);
    expect(isDue(known, 60 * DAY_MS)).toBe(true);
    expect(known).toMatchObject({ correct: 0, lapses: 0, fromTest: true });
  });

  it('keeps what was known about it, and a later mistake brings it back', () => {
    const missed = reviewWord(undefined, false, 0, R);
    const known = knowWord(missed, 1000, R);
    expect(known).toMatchObject({ firstSeen: 0, lapses: 1, lastCorrect: true });
    expect(wordStatus(reviewWord(known, false, 2000, R), R)).toBe('mistake');
  });
});
