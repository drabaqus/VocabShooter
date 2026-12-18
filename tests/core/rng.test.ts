import { describe, expect, it } from 'vitest';
import { createSeededRng, randomInt, shuffle } from '../../src/core/rng';

describe('rng', () => {
  it('is deterministic for a seed', () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    expect([a.next(), a.next(), a.next()]).toEqual([b.next(), b.next(), b.next()]);
  });

  it('stays within [0, 1)', () => {
    const rng = createSeededRng(7);
    for (let i = 0; i < 1000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('randomInt stays in range', () => {
    const rng = createSeededRng(1);
    for (let i = 0; i < 200; i++) expect(randomInt(rng, 3)).toBeLessThan(3);
  });

  it('shuffle keeps every element and does not mutate input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(createSeededRng(3), input);
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
