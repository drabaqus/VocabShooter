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
      streak: 1, correctToday: 2, dailyGoal: 2, strong: 0, learning: 3, due: 0, total: 4,
    });
    time.now += DAY_MS;
    expect(after.summary(['a', 'b', 'c'])).toMatchObject({ streak: 1, correctToday: 0, due: 3 });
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

  it('drops damaged saved data', async () => {
    const { create, storage } = setup();
    await storage.save('w', { a: { lastSeen: 'x' }, b: null });
    await storage.save('d', [1, 2]);
    const p = create();
    await p.load();
    expect(p.summary(['a', 'b'])).toMatchObject({ learning: 0, streak: 0, correctToday: 0 });
  });
});
