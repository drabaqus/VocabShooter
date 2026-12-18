import { describe, expect, it } from 'vitest';
import { loadPacks } from '../../src/content/loadPacks';
import { bundledPackSources } from '../../src/content/bundled';
import { playableItems } from '../../src/core/distractors';
import { pickDistractors } from '../../src/core/distractors';
import { createSeededRng } from '../../src/core/rng';

describe('loadPacks', () => {
  it('keeps good packs and logs bad ones without throwing', () => {
    const log: string[] = [];
    const packs = loadPacks(
      {
        good: { schemaVersion: 1, id: 'g', targetLanguage: 'en', level: 'A1', topics: [], items: [] },
        old: { schemaVersion: 99 },
        junk: 'not json object',
      },
      (m) => log.push(m),
    );
    expect(packs.map((p) => p.id)).toEqual(['g']);
    expect(log).toHaveLength(2);
  });
});

describe('bundled content', () => {
  it('every bundled pack loads cleanly', () => {
    const log: string[] = [];
    const packs = loadPacks(bundledPackSources, (m) => log.push(m));
    expect(log).toEqual([]);
    expect(packs.length).toBe(Object.keys(bundledPackSources).length);
  });

  it('the A1 pack can fill three lanes for every Persian item', () => {
    const pack = loadPacks(bundledPackSources, () => undefined).find((p) => p.id === 'en-a1-core');
    expect(pack).toBeDefined();
    const pool = playableItems(pack!.items, 'fa');
    expect(pool.length).toBe(pack!.items.length);
    for (const item of pool) expect(pickDistractors(item, pool, 'fa', 2, createSeededRng(1))).toHaveLength(2);
  });
});
