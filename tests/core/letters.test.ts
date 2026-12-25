import { describe, expect, it } from 'vitest';
import { CARD_GAMES } from '../../src/config/games';
import { canSpell, LettersGame, pickLetterWords, type LettersEvent } from '../../src/core/letters';
import { createSeededRng } from '../../src/core/rng';
import { item } from '../helpers';

const RULES = { words: 2, minLetters: 3, maxLetters: 6, allowedSlips: 1, slipsBeforeHint: 2, points: 20, streakPoints: 4, maxStreak: 5 };
const game = (...words: string[]) => new LettersGame(words.map((word) => item(word, `fa-${word}`)), 'fa', RULES, createSeededRng(2));

/** Taps the tiles in the order of the word. */
function spell(g: LettersGame, word: string): LettersEvent[] {
  const used = new Set<number>();
  return [...word].flatMap((letter) => {
    const tile = g.tiles.findIndex((t, i) => t === letter && !used.has(i));
    used.add(tile);
    return g.tap(tile);
  });
}
const wrongTile = (g: LettersGame, letter: string) => g.tiles.findIndex((t) => t !== letter);

describe('words that can be spelled', () => {
  it.each([['pan', true], ['montaña', false], ['niño', true], ['go', false], ['T-shirt', false], ['to go', false]])('%s: %s', (word, expected) => {
    expect(canSpell(item(word, 'x'), RULES)).toBe(expected);
  });

  it('come from the words the player has met', () => {
    const record = { firstSeen: 0, lastSeen: 0, dueAt: 9, stabilityDays: 1, lapses: 0, correct: 1, lastCorrect: true };
    const learning = { now: () => 1, newWordsLeft: () => 0, status: () => undefined, record: (id: string) => (id === 'new' ? undefined : record) };
    const items = ['new', 'cat', 'go', 'dog', 'bird'].map((word) => item(word, `fa-${word}`));
    const picked = pickLetterWords(items, learning, 'fa', RULES, createSeededRng(1)).map((i) => i.id);
    expect(picked).toHaveLength(2);
    expect(picked).not.toContain('new');
    expect(picked).not.toContain('go');
  });
});

describe('LettersGame', () => {
  it('mixes the letters and never shows the word itself', () => {
    for (let seed = 0; seed < 40; seed++) {
      const { tiles } = new LettersGame([item('cat', 'گربه')], 'fa', RULES, createSeededRng(seed));
      expect([...tiles].sort()).toEqual(['a', 'c', 't']);
      expect(tiles.join('')).not.toBe('cat');
    }
  });

  it('builds words one after another and scores them', () => {
    const g = game('apple', 'dog');
    expect(g.meaning).toBe('fa-apple');
    g.nextWord();
    expect(g.wordNumber).toBe(1);
    expect(spell(g, 'apple').slice(-1)).toEqual([{ type: 'wordDone', itemId: 'apple', isKnown: true, isLast: false }]);
    g.nextWord();
    expect(spell(g, 'dog').slice(-1)).toEqual([{ type: 'gameOver', score: 44, correct: 2, answered: 2 }]);
  });

  it('takes any tile with the right letter, and each tile once', () => {
    const g = game('egg');
    const [first = -1, second = -1] = g.tiles.flatMap((t, i) => (t === 'g' ? [i] : []));
    g.tap(g.tiles.indexOf('e'));
    expect(g.tap(second)).toEqual([{ type: 'placed', tile: second }]);
    expect(g.tap(second)).toEqual([]);
    expect(g.tap(first)[0]).toEqual({ type: 'placed', tile: first });
  });

  it('forgives one slip, then shows the letter and counts the word as missed', () => {
    const g = game('dog');
    const wrong = wrongTile(g, 'd');
    expect(g.tap(wrong)).toEqual([{ type: 'slipped', tile: wrong, hint: null }]);
    expect(g.tap(wrong)).toEqual([{ type: 'slipped', tile: wrong, hint: g.tiles.indexOf('d') }]);
    expect(spell(g, 'dog').slice(-2)).toEqual([
      { type: 'wordDone', itemId: 'dog', isKnown: false, isLast: true },
      { type: 'gameOver', score: 0, correct: 0, answered: 1 },
    ]);
    const forgiven = game('dog');
    forgiven.tap(wrongTile(forgiven, 'd'));
    expect(spell(forgiven, 'dog')).toContainEqual({ type: 'wordDone', itemId: 'dog', isKnown: true, isLast: true });
  });

  it('needs no more words than it takes to open it', () => {
    expect(CARD_GAMES.letters.minWords).toBeGreaterThanOrEqual(CARD_GAMES.letters.rules.words);
  });
});
