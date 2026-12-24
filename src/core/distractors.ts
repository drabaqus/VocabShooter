import type { LanguageCode, WordItem } from './types';
import { shuffle, type Rng } from './rng';

/** Items that can be asked in this native language (they have a translation). */
export function playableItems(items: readonly WordItem[], native: LanguageCode): WordItem[] {
  return items.filter((item) => (item.translations[native] ?? '').trim() !== '');
}

/**
 * Picks wrong answers from the same pool. Prefers words that share a hint, then the
 * same part of speech, so options are plausible rather than trivially wrong.
 * Never returns a text equal to the correct answer or a duplicate.
 */
export function pickDistractors(
  answer: WordItem,
  pool: readonly WordItem[],
  native: LanguageCode,
  count: number,
  rng: Rng,
): WordItem[] {
  const correct = answer.translations[native];
  const hints = new Set(answer.distractorHints ?? []);
  const tier = (item: WordItem): number => {
    if (item.distractorHints?.some((h) => hints.has(h))) return 0;
    if (item.target.pos !== undefined && item.target.pos === answer.target.pos) return 1;
    return 2;
  };

  const candidates = shuffle(
    rng,
    pool.filter((item) => item.id !== answer.id),
  ).sort((a, b) => tier(a) - tier(b));

  const picked: WordItem[] = [];
  const seen = new Set([correct]);
  for (const item of candidates) {
    const text = item.translations[native];
    if (text === undefined || seen.has(text)) continue;
    seen.add(text);
    picked.push(item);
    if (picked.length === count) break;
  }
  return picked;
}
