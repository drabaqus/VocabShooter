import { isDue, type LearningView } from './learning/memory';
import { shuffle, type Rng } from './rng';
import type { LanguageCode, WordItem } from './types';

/** Tunable numbers of the card game; values live in src/config. */
export interface PairsRules {
  readonly boards: number;
  readonly pairsPerBoard: number;
  readonly points: number;
  /** Extra points for every pair in a row before this one, up to `maxStreak` of them. */
  readonly streakPoints: number;
  readonly maxStreak: number;
}

export type CardSide = 'word' | 'meaning';

export interface PairsCard {
  readonly itemId: string;
  readonly text: string;
}

export interface PairsBoard {
  readonly words: readonly PairsCard[];
  readonly meanings: readonly PairsCard[];
}

export type PairsEvent =
  | { readonly type: 'selected'; readonly side: CardSide; readonly itemId: string }
  /** `proof` says what the pair shows about the word; null when it was missed before or simply left over. */
  | { readonly type: 'matched'; readonly itemId: string; readonly proof: 'known' | null }
  /** `isFirst` is false when this word was already missed. */
  | { readonly type: 'mismatched'; readonly wordId: string; readonly meaningId: string; readonly isFirst: boolean }
  | { readonly type: 'boardDone' }
  | { readonly type: 'gameOver'; readonly score: number; readonly correct: number; readonly answered: number };

/** Words for a game, those due for review first. No two share a text or meaning, so every pair is clear. */
export function pickPairs(items: readonly WordItem[], learning: LearningView, native: LanguageCode, rules: PairsRules, rng: Rng): WordItem[] {
  const now = learning.now();
  const known = shuffle(rng, items).flatMap((item) => {
    const record = learning.record(item.id);
    return record === undefined ? [] : [{ item, due: isDue(record, now) }];
  }).sort((a, b) => Number(b.due) - Number(a.due));
  const seen = new Set<string>();
  const picked: WordItem[] = [];
  for (const { item } of known) {
    const faces = [item.target.text, item.translations[native] ?? ''];
    if (faces.some((face) => face === '' || seen.has(face))) continue;
    faces.forEach((face) => seen.add(face));
    picked.push(item);
  }
  const boards = Math.min(rules.boards, Math.floor(picked.length / rules.pairsPerBoard));
  return picked.slice(0, boards * rules.pairsPerBoard);
}

/** Joining words with their meanings, board after board. A mistake costs the streak and nothing else. */
export class PairsGame {
  readonly boardCount: number;
  private boardIndex = 0;
  private current: PairsBoard;
  private open = new Set<string>();
  private readonly missed = new Set<string>();
  private selected: { readonly side: CardSide; readonly itemId: string } | null = null;
  private score = 0;
  private streak = 0;

  constructor(private readonly items: readonly WordItem[], private readonly native: LanguageCode, private readonly rules: PairsRules, private readonly rng: Rng) {
    this.boardCount = Math.ceil(items.length / rules.pairsPerBoard);
    this.current = this.deal();
  }

  get board(): PairsBoard {
    return this.current;
  }

  /** Counted from 1. */
  get boardNumber(): number {
    return this.boardIndex + 1;
  }

  tap(side: CardSide, itemId: string): PairsEvent[] {
    if (!this.open.has(itemId)) return [];
    const first = this.selected;
    if (first === null || first.side === side) {
      this.selected = { side, itemId };
      return [{ type: 'selected', side, itemId }];
    }
    this.selected = null;
    if (first.itemId !== itemId) {
      const [wordId, meaningId] = side === 'word' ? [itemId, first.itemId] : [first.itemId, itemId];
      const isFirst = !this.missed.has(wordId);
      this.missed.add(wordId);
      this.streak = 0;
      return [{ type: 'mismatched', wordId, meaningId, isFirst }];
    }
    return this.match(itemId);
  }

  /** Deals the next board; call it after `boardDone`. */
  nextBoard(): void {
    if (this.open.size > 0 || this.boardNumber >= this.boardCount) return;
    this.boardIndex += 1;
    this.current = this.deal();
  }

  private match(itemId: string): PairsEvent[] {
    // The last pair needs no knowledge: nothing else is left.
    const isLeftOver = this.open.size === 1;
    this.open.delete(itemId);
    const isMissed = this.missed.has(itemId);
    if (!isMissed) {
      this.score += this.rules.points + Math.min(this.streak, this.rules.maxStreak) * this.rules.streakPoints;
      this.streak += 1;
    }
    const events: PairsEvent[] = [{ type: 'matched', itemId, proof: isMissed || isLeftOver ? null : 'known' }];
    if (this.open.size > 0) return events;
    if (this.boardNumber < this.boardCount) return [...events, { type: 'boardDone' }];
    const answered = this.items.length;
    return [...events, { type: 'gameOver', score: this.score, correct: answered - this.missed.size, answered }];
  }

  private deal(): PairsBoard {
    const { pairsPerBoard } = this.rules;
    const items = this.items.slice(this.boardIndex * pairsPerBoard, (this.boardIndex + 1) * pairsPerBoard);
    this.open = new Set(items.map((item) => item.id));
    return {
      words: shuffle(this.rng, items.map((item) => ({ itemId: item.id, text: item.target.text }))),
      meanings: shuffle(this.rng, items.map((item) => ({ itemId: item.id, text: item.translations[this.native] ?? '' }))),
    };
  }
}
