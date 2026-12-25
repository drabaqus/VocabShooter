import { describe, expect, it } from 'vitest';
import { NEW_FARM } from '../../src/core/farm';
import { mergeDaily, mergeFarm, mergeWords } from '../../src/core/merge';

const word = (firstSeen: number, lastSeen: number, correct = 1) => ({ firstSeen, lastSeen, dueAt: lastSeen + 1, stabilityDays: 1, lapses: 0, correct, lastCorrect: true });
const daily = (part: object) => ({ day: 0, correct: 0, streak: 0, goalDay: 0, shields: 0, ...part });

it('keeps every word, and the latest answer of words both know', () => {
  const a = { cat: word(1, 5, 2), dog: word(1, 1) };
  const b = { cat: word(3, 9, 7), sun: word(2, 2) };
  const merged = mergeWords(a, b);
  expect(merged).toEqual({ cat: { ...word(3, 9, 7), firstSeen: 1 }, dog: a.dog, sun: b.sun });
  expect(mergeWords(b, a)).toEqual(merged);
});

describe('mergeDaily', () => {
  const both = (a: object, b: object) => {
    const merged = mergeDaily(daily(a), daily(b));
    expect(mergeDaily(daily(b), daily(a))).toEqual(merged);
    return merged;
  };

  it('keeps the old streak on a phone that has none yet', () => {
    expect(both({ day: 100, correct: 3 }, { day: 99, correct: 30, streak: 20, goalDay: 99, shields: 1 }))
      .toEqual({ day: 100, correct: 3, streak: 20, goalDay: 99, shields: 1 });
  });

  it('joins a streak that goes on elsewhere', () => {
    expect(both({ streak: 20, goalDay: 99 }, { streak: 2, goalDay: 101 })).toMatchObject({ streak: 22, goalDay: 101 });
    expect(both({ streak: 5, goalDay: 100 }, { streak: 4, goalDay: 101 })).toMatchObject({ streak: 6 });
    expect(both({ streak: 5, goalDay: 100 }, { streak: 5, goalDay: 100 })).toMatchObject({ streak: 5 });
  });

  it('bridges missed days with shields only', () => {
    expect(both({ streak: 20, goalDay: 98, shields: 1 }, { streak: 1, goalDay: 100 })).toMatchObject({ streak: 21, shields: 0 });
    expect(both({ streak: 20, goalDay: 90, shields: 1 }, { streak: 1, goalDay: 100 })).toMatchObject({ streak: 1, shields: 1 });
  });
});

it('joins farms without adding coins up', () => {
  const a = { ...NEW_FARM, coins: 50, owned: ['well'], plotFlowers: { work: 3 }, ordersDay: 4, badges: ['x'] };
  const b = { ...NEW_FARM, coins: 80, owned: ['well', 'tree'], plotFlowers: { work: 1, travel: 2 }, ordersDay: 3 };
  const merged = mergeFarm(a, b);
  expect(merged).toMatchObject({ coins: 80, owned: ['well', 'tree'], plotFlowers: { work: 3, travel: 2 }, ordersDay: 4, badges: ['x'] });
  expect(mergeFarm(merged, b)).toEqual(merged);
});
