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

  const packs = loadPacks(bundledPackSources, () => undefined);

  it('includes the A1 and A2 core packs with unique ids', () => {
    const ids = packs.map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(['en-a1-core', 'en-a2-core']));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses every word id once per taught language, because word memory is stored by id', () => {
    const ids = packs.flatMap((p) => p.items.map((i) => `${p.targetLanguage}:${i.id}`));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it.each(packs.map((p) => [p.id, p] as const))('%s can fill three lanes for every Persian item', (_id, pack) => {
    const pool = playableItems(pack.items, 'fa');
    expect(pool.length).toBe(pack.items.length);
    expect(new Set(pool.map((i) => i.translations['fa'])).size).toBe(pool.length);
    for (const item of pool) expect(pickDistractors(item, pool, 'fa', 2, createSeededRng(1))).toHaveLength(2);
  });
});
