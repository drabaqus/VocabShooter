import { describe, expect, it } from 'vitest';
import { DAY_MS } from '../../src/core/learning/memory';
import { MemoryStorageService } from '../../src/services/MemoryStorageService';
import { ProgressService } from '../../src/services/ProgressService';
import { LEARNING } from '../learningRules';

const KEYS = { words: 'w', daily: 'd' };

function setup(storage = new MemoryStorageService()) {
  const time = { now: 100 * DAY_MS };
  const clock = { now: () => time.now, timezoneOffsetMinutes: () => 0 };
  return { storage, time, create: () => new ProgressService(storage, clock, LEARNING, KEYS) };
}

describe('ProgressService', () => {
  it('remembers words and the daily goal across restarts', async () => {
    const { create, time } = setup();
    const before = create();
    await before.recordAnswer('a', true);
    await before.recordAnswer('b', true);
    await before.recordAnswer('c', false);
    const after = create();
    await after.load();
    expect(after.summary(['a', 'b', 'c', 'x'])).toEqual({
      streak: 1, shields: 1, shieldsInUse: 0, correctToday: 2, dailyGoal: 2, strong: 0, learning: 2, mistakes: 1, due: 0, total: 4,
    });
    time.now += DAY_MS;
    expect(after.summary(['a', 'b', 'c'])).toMatchObject({ streak: 1, correctToday: 0, due: 3 });
  });

  it('reads records saved before answers were counted', async () => {
    const { create, storage } = setup();
    const old = { firstSeen: 0, lastSeen: 0, stabilityDays: 8, lapses: 2 };
    await storage.save('w', { a: { ...old, dueAt: 8 * DAY_MS }, b: { ...old, stabilityDays: 0, dueAt: LEARNING.relearnDelayMs } });
    const p = create();
    expect(p.hasAnswers()).toBe(false);
    await p.load();
    expect(p.hasAnswers()).toBe(true);
    expect(p.record('a')).toMatchObject({ correct: 1, lapses: 2 });
    expect([p.status('a'), p.status('b'), p.status('x')]).toEqual(['strong', 'mistake', undefined]);
  });

  it('limits new words per day', async () => {
    const { create, time } = setup();
    const p = create();
    await p.recordAnswer('a', true);
    expect(p.newWordsLeft()).toBe(1);
    await p.recordAnswer('b', false);
    expect(p.newWordsLeft()).toBe(0);
    time.now += DAY_MS;
    expect(p.newWordsLeft()).toBe(2);
  });

  it('does not count words of the level test as new, also after a restart', async () => {
    const { create } = setup();
    const before = create();
    await before.recordAnswer('a', true, true);
    await before.recordAnswer('b', false, true);
    await before.recordAnswer('b', false);
    expect(before.newWordsLeft()).toBe(2);
    const after = create();
    await after.load();
    expect(after.newWordsLeft()).toBe(2);
  });

  it('opens another portion of new words when the daily goal is reached', async () => {
    const { create } = setup();
    const p = create();
    await p.recordAnswer('a', true);
    expect(p.newWordsLeft()).toBe(1);
    await p.recordAnswer('b', true);
    expect(p.newWordsLeft()).toBe(2);
  });

  it('gives progress saved before shields the first one, which saves a missed day', async () => {
    const { create, storage, time } = setup();
    await storage.save('d', { day: 98, correct: 2, streak: 7, goalDay: 98 });
    const p = create();
    await p.load();
    expect(p.summary([])).toMatchObject({ streak: 7, shields: 0, shieldsInUse: 1 });
    time.now += DAY_MS;
    expect(p.summary([])).toMatchObject({ streak: 0, shields: 1, shieldsInUse: 0 });
  });

  it('drops damaged saved data', async () => {
    const { create, storage } = setup();
    await storage.save('w', { a: { lastSeen: 'x' }, b: null });
    await storage.save('d', [1, 2]);
    const p = create();
    await p.load();
    expect(p.summary(['a', 'b'])).toMatchObject({ learning: 0, streak: 0, correctToday: 0 });
  });
});
