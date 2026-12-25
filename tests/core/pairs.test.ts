import { describe, expect, it } from 'vitest';
import { CARD_GAMES } from '../../src/config/games';
import type { LearningView, WordRecord } from '../../src/core/learning';
import { PairsGame, pickPairs, type PairsEvent } from '../../src/core/pairs';
import { createSeededRng } from '../../src/core/rng';
import { item } from '../helpers';

const RULES = { boards: 2, pairsPerBoard: 3, points: 10, streakPoints: 2, maxStreak: 2 };
const words = (count: number) => Array.from({ length: count }, (_, i) => item(`w${i}`, `m${i}`));
const game = (count = 6) => new PairsGame(words(count), 'fa', RULES, createSeededRng(1));
const join = (g: PairsGame, wordId: string, meaningId = wordId): PairsEvent[] => [...g.tap('word', wordId), ...g.tap('meaning', meaningId)];
const last = (events: PairsEvent[]) => events[events.length - 1];

const NOW = 1000;
const learning = (due: Record<string, boolean>): LearningView => ({
  now: () => NOW,
  newWordsLeft: () => 0,
  status: () => undefined,
  record: (id: string) => (id in due
    ? { firstSeen: 0, lastSeen: 0, dueAt: due[id] ? 0 : NOW * 2, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true } satisfies WordRecord
    : undefined),
});

describe('pickPairs', () => {
  const pick = (items: ReturnType<typeof words>, due: Record<string, boolean>) => pickPairs(items, learning(due), 'fa', RULES, createSeededRng(3)).map((i) => i.id);

  it('takes known words only, due ones first, in full boards', () => {
    const due = { w0: false, w1: true, w2: false, w3: true, w4: true };
    expect(pick(words(9), due).sort()).toEqual(['w1', 'w3', 'w4']);
  });

  it('never takes two words with the same meaning', () => {
    const items = [...words(3), item('twin', 'm0')];
    const picked = pick(items, { w0: true, w1: true, w2: true, twin: true });
    expect(picked).toHaveLength(3);
    expect(picked.includes('w0') && picked.includes('twin')).toBe(false);
  });
});

describe('PairsGame', () => {
  it('shows every word of a board with its meaning', () => {
    const { words: left, meanings } = game().board;
    expect(left.map((c) => c.itemId).sort()).toEqual(['w0', 'w1', 'w2']);
    expect(meanings.map((c) => c.text).sort()).toEqual(['m0', 'm1', 'm2']);
  });

  it('joins from either side, and another card of the same side only moves the choice', () => {
    const g = game();
    expect(g.tap('meaning', 'w1')).toEqual([{ type: 'selected', side: 'meaning', itemId: 'w1' }]);
    expect(last(g.tap('word', 'w1'))).toEqual({ type: 'matched', itemId: 'w1', proof: 'known' });
    g.tap('word', 'w0');
    expect(g.tap('word', 'w2')).toEqual([{ type: 'selected', side: 'word', itemId: 'w2' }]);
    expect(g.tap('meaning', 'w1')).toEqual([]);
  });

  it('counts a missed word once and proves nothing about it afterwards', () => {
    const g = game();
    expect(last(join(g, 'w0', 'w1'))).toEqual({ type: 'mismatched', wordId: 'w0', meaningId: 'w1', isFirst: true });
    expect(last(join(g, 'w0', 'w2'))).toMatchObject({ isFirst: false });
    expect(last(join(g, 'w0'))).toEqual({ type: 'matched', itemId: 'w0', proof: null });
  });

  it('counts the last pair of a board too, so the daily goal agrees with the result', () => {
    const g = game();
    join(g, 'w0');
    join(g, 'w1');
    expect(join(g, 'w2').slice(1)).toEqual([{ type: 'matched', itemId: 'w2', proof: 'known' }, { type: 'boardDone' }]);
  });

  it('deals the next board only when this one is done, and ends after the last', () => {
    const g = game();
    g.nextBoard();
    expect(g.boardNumber).toBe(1);
    for (const id of ['w0', 'w1', 'w2']) join(g, id);
    g.nextBoard();
    expect(g.boardNumber).toBe(2);
    join(g, 'w3', 'w4');
    join(g, 'w3');
    join(g, 'w4');
    // 10, 12, 14 on the first board; the mistake costs the streak, then 10 and 12.
    expect(last(join(g, 'w5'))).toEqual({ type: 'gameOver', score: 58, correct: 5, answered: 6 });
  });
});

it('the bundled rules fill a board with the words the game needs', () => {
  const { minWords, rules } = CARD_GAMES.pairs;
  expect(minWords).toBeGreaterThanOrEqual(rules.pairsPerBoard);
});
