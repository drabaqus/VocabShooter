import { describe, expect, it } from 'vitest';
import { pickDistractors, playableItems } from '../../src/core/distractors';
import { createSeededRng } from '../../src/core/rng';
import type { WordItem } from '../../src/core/types';
import { ITEMS, item } from '../helpers';

describe('playableItems', () => {
  it('keeps only items translated into the native language', () => {
    const items = [...ITEMS, { id: 'x', target: { text: 'x' }, translations: { fi: 'x' } }];
    expect(playableItems(items, 'fa')).toHaveLength(ITEMS.length);
    expect(playableItems(items, 'fi')).toHaveLength(1);
  });
});

const texts = (items: WordItem[]) => items.map((i) => i.translations['fa']);

describe('pickDistractors', () => {
  const apple = ITEMS[0]!;

  it('returns distinct wrong answers, never the correct one', () => {
    for (let seed = 0; seed < 50; seed++) {
      const out = texts(pickDistractors(apple, ITEMS, 'fa', 2, createSeededRng(seed)));
      expect(out).toHaveLength(2);
      expect(new Set(out).size).toBe(2);
      expect(out).not.toContain('سیب');
    }
  });

  it('prefers words that share a hint', () => {
    const out = texts(pickDistractors(apple, ITEMS, 'fa', 2, createSeededRng(5)));
    expect(out.sort()).toEqual(['موز', 'پرتقال'].sort());
  });

  it('skips items whose translation equals the answer', () => {
    const pool = [apple, item('apple2', 'سیب'), item('pear', 'گلابی'), item('fig', 'انجیر')];
    const out = texts(pickDistractors(apple, pool, 'fa', 2, createSeededRng(1)));
    expect(out.sort()).toEqual(['انجیر', 'گلابی'].sort());
  });

  it('returns fewer when the pool is too small', () => {
    expect(pickDistractors(apple, [apple, ITEMS[1]!], 'fa', 2, createSeededRng(1))).toHaveLength(1);
  });
});
