import { knownWords, pointsFor, type CardGameOver, type CardScoring } from './cardGame';
import type { LearningView } from './learning/memory';
import { shuffle, type Rng } from './rng';
import type { LanguageCode, WordItem } from './types';

/** Tunable numbers of the spelling game; values live in src/config. */
export interface LettersRules extends CardScoring {
  readonly words: number;
  /** Shorter words are no puzzle, longer ones do not fit a phone. */
  readonly minLetters: number;
  readonly maxLetters: number;
  /** One slip of the finger must not count as not knowing the word. */
  readonly allowedSlips: number;
  /** Wrong taps for the same letter before the right one is shown. */
  readonly slipsBeforeHint: number;
}

export type LettersEvent =
  | { readonly type: 'placed'; readonly tile: number }
  /** `hint` is a tile that would be right, once the player has tried often enough. */
  | { readonly type: 'slipped'; readonly tile: number; readonly hint: number | null }
  | { readonly type: 'wordDone'; readonly itemId: string; readonly isKnown: boolean; readonly isLast: boolean }
  | CardGameOver;

/** Only words of letters alone, without spaces or hyphens, that fit on the screen. */
export function canSpell({ target }: WordItem, { minLetters, maxLetters }: LettersRules): boolean {
  const letters = [...target.text];
  return letters.length >= minLetters && letters.length <= maxLetters && letters.every((letter) => /\p{L}/u.test(letter));
}

export function pickLetterWords(items: readonly WordItem[], learning: LearningView, native: LanguageCode, rules: LettersRules, rng: Rng): WordItem[] {
  return knownWords(items, learning, rng).filter((item) => (item.translations[native] ?? '') !== '' && canSpell(item, rules)).slice(0, rules.words);
}

/** Building words letter by letter from their meaning. Only the right next letter is accepted. */
export class LettersGame {
  private index = 0;
  private dealt: readonly string[] = [];
  private used: number[] = [];
  private slips = 0;
  private slipsHere = 0;
  private score = 0;
  private streak = 0;
  private correct = 0;

  constructor(private readonly items: readonly WordItem[], private readonly native: LanguageCode, private readonly rules: LettersRules, private readonly rng: Rng) {
    this.deal();
  }

  /** Counted from 1. */
  get wordNumber(): number {
    return this.index + 1;
  }

  get wordCount(): number {
    return this.items.length;
  }

  get meaning(): string {
    return this.items[this.index]?.translations[this.native] ?? '';
  }

  /** The letters of the word, mixed up. */
  get tiles(): readonly string[] {
    return this.dealt;
  }

  tap(tile: number): LettersEvent[] {
    const item = this.items[this.index];
    const next = this.letters[this.used.length];
    if (item === undefined || next === undefined || this.used.includes(tile) || this.dealt[tile] === undefined) return [];
    if (this.dealt[tile] !== next) {
      this.slips += 1;
      this.slipsHere += 1;
      const hint = this.slipsHere >= this.rules.slipsBeforeHint ? this.dealt.findIndex((letter, i) => letter === next && !this.used.includes(i)) : null;
      return [{ type: 'slipped', tile, hint }];
    }
    this.used.push(tile);
    this.slipsHere = 0;
    const events: LettersEvent[] = [{ type: 'placed', tile }];
    return this.used.length < this.letters.length ? events : [...events, ...this.finishWord(item.id)];
  }

  /** Call it after `wordDone`. */
  nextWord(): void {
    if (this.used.length < this.letters.length || this.wordNumber >= this.wordCount) return;
    this.index += 1;
    this.deal();
  }

  private get letters(): readonly string[] {
    return [...(this.items[this.index]?.target.text ?? '')];
  }

  private finishWord(itemId: string): LettersEvent[] {
    const isKnown = this.slips <= this.rules.allowedSlips;
    if (isKnown) {
      this.score += pointsFor(this.streak, this.rules);
      this.correct += 1;
    }
    this.streak = isKnown ? this.streak + 1 : 0;
    const isLast = this.wordNumber === this.wordCount;
    const done: LettersEvent = { type: 'wordDone', itemId, isKnown, isLast };
    return isLast ? [done, { type: 'gameOver', score: this.score, correct: this.correct, answered: this.wordCount }] : [done];
  }

  private deal(): void {
    const { letters } = this;
    this.used = [];
    this.slips = 0;
    this.slipsHere = 0;
    const mixed = shuffle(this.rng, letters);
    // Chance may leave the word as it is; moving the first letter to the end always mixes it.
    this.dealt = mixed.join('') === letters.join('') ? [...mixed.slice(1), ...mixed.slice(0, 1)] : mixed;
  }
}
