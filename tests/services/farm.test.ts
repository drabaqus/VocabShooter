import { describe, expect, it } from 'vitest';
import { DECORATIONS, FARM_RULES } from '../../src/config/farm';
import { LEARNING_RULES } from '../../src/config/learning';
import { bundledLocaleSources } from '../../src/content/bundled';
import { ORDER_IDS } from '../../src/core/farm';
import { DAY_MS } from '../../src/core/learning/memory';
import { FarmService } from '../../src/services/FarmService';
import { MemoryStorageService } from '../../src/services/MemoryStorageService';
import { ProgressService } from '../../src/services/ProgressService';
import { RoundLog } from '../../src/services/RoundLog';

function setup() {
  const storage = new MemoryStorageService();
  const time = { now: 100 * DAY_MS };
  const progress = new ProgressService(storage, { now: () => time.now, timezoneOffsetMinutes: () => 0 }, LEARNING_RULES, { words: 'w', daily: 'd' });
  const words = { today: () => progress.today(), flowers: () => 0, chances: () => ({ thirsty: 0, mistakes: 0, newWords: 1 }) };
  const create = () => new FarmService(storage, 'farm', FARM_RULES, words);
  return { storage, time, progress, create };
}

describe('FarmService and RoundLog', () => {
  it('earns coins from a round, keeps them, and gives new orders the next day', async () => {
    const { create, progress, time } = setup();
    const farm = create();
    const round = new RoundLog(progress, farm);
    round.start();
    round.record('a', true);
    round.record('b', false);
    // One new word, plus the finished order to plant one.
    expect(round.coins).toBe(FARM_RULES.coinsForNewWord + FARM_RULES.coinsForOrder);
    expect([...round.missed]).toEqual(['b']);
    const again = create();
    await again.load();
    expect(again.view().coins).toBe(round.coins);
    expect(again.view().orders[0]).toMatchObject({ id: 'plant', done: 1 });
    time.now += DAY_MS;
    expect(again.view().orders[0]).toMatchObject({ id: 'plant', done: 0 });
    round.start();
    expect(round.coins).toBe(0);
  });

  it('survives damaged saved data', async () => {
    const { create, storage } = setup();
    await storage.save('farm', { coins: -5, owned: [1, 'bee'], mostFlowers: 'x', ordersDay: 100, orders: [null, { id: 'gone' }] });
    const farm = create();
    await farm.load();
    expect(farm.view()).toMatchObject({ coins: 0, owned: ['bee'], level: 1, orders: [] });
  });
});

it('every farm text exists in every locale', () => {
  const keys = [...DECORATIONS.map((d) => `decoration.${d.id}`), ...ORDER_IDS.map((id) => `orders.${id}`), ...FARM_RULES.levelFlowers.map((_, i) => `farm.level.${i + 1}`)];
  for (const source of Object.values(bundledLocaleSources)) {
    const { strings } = source as { strings: Record<string, string> };
    expect(keys.filter((key) => !strings[key])).toEqual([]);
  }
});
