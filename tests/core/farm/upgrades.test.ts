import { describe, expect, it } from 'vitest';
import { CANNON_ID, CANNON_LEVELS, HELPER_IDS, HELPERS, RAPID, RAPID_ID } from '../../../src/config/upgrades';
import { CANNON_SKINS } from '../../../src/config/theme';
import { bundledLocaleSources } from '../../../src/content/bundled';
import { boughtLevels, buyUpgrade, NEW_FARM, nextPrice } from '../../../src/core/farm';
import { mergeFarm } from '../../../src/core/merge';
import { readFarm } from '../../../src/services/readFarm';
import { canUpgrade, gearOf, workshopView } from '../../../src/wiring/upgrades';
import { RULES } from '../../helpers';

const upgrade = { id: 'x', prices: [10, 30] };

describe('upgrades', () => {
  it('sells one level after the other while there are coins', () => {
    const one = buyUpgrade({ ...NEW_FARM, coins: 45 }, upgrade)!;
    expect([one.coins, one.upgrades]).toEqual([35, { x: 1 }]);
    const two = buyUpgrade(one, upgrade)!;
    expect([two.coins, nextPrice(two, upgrade), buyUpgrade({ ...two, coins: 999 }, upgrade)]).toEqual([5, null, null]);
    expect(buyUpgrade({ ...NEW_FARM, coins: 9 }, upgrade)).toBeNull();
  });

  it('survives damaged data and joins two devices', () => {
    expect(readFarm({ upgrades: { x: -3, y: 'a', z: 2 } }).upgrades).toEqual({ x: 0, y: 0, z: 2 });
    expect(readFarm({ coins: 5 }).upgrades).toEqual({});
    expect(boughtLevels({ upgrades: { x: 77.5 } }, upgrade)).toBe(2);
    const merged = mergeFarm({ ...NEW_FARM, upgrades: { cannon: 3 } }, { ...NEW_FARM, upgrades: { cannon: 1, dog: 2 } });
    expect(merged.upgrades).toEqual({ cannon: 3, dog: 2 });
  });
});

describe('gear', () => {
  const full = { coins: 0, upgrades: { [CANNON_ID]: 99, [RAPID_ID]: 1, ...Object.fromEntries(HELPER_IDS.map((id) => [id, 99])) } };

  it('changes nothing for a new player', () => {
    const gear = gearOf(NEW_FARM);
    expect(gear.apply(RULES)).toEqual(RULES);
    expect(gear.variety).toEqual({ strongHits: 0, guards: 0, hints: 0, startCharge: 0 });
  });

  it('is strongest at the last level', () => {
    const gear = gearOf(full);
    expect(gear.apply(RULES).fireIntervalMs).toBeLessThan(RULES.fireIntervalMs);
    expect(gear.variety).toEqual({ strongHits: 3, guards: 3, hints: 3, startCharge: 2 });
    expect(canUpgrade({ ...full, coins: 1e6 })).toBe(false);
    expect(workshopView(full).cannon).toMatchObject({ level: CANNON_LEVELS.length, price: null, next: null });
  });

  it('fires faster while held once rapid fire is bought, but not without end', () => {
    const held = (upgrades: Record<string, number>, fireIntervalMs = 420) => gearOf({ coins: 0, upgrades }).apply({ ...RULES, fireIntervalMs }).fireIntervalMs;
    expect(held({ [RAPID_ID]: 1 })).toBeCloseTo(420 / RAPID.fireRate);
    expect(held({ [RAPID_ID]: 1, [CANNON_ID]: 9 })).toBeLessThan(held({ [RAPID_ID]: 1 }));
    expect(held({ [RAPID_ID]: 1 }, 150)).toBe(RAPID.leastIntervalMs);
    expect(held({ [RAPID_ID]: 1 }, 90)).toBe(90);
    expect(workshopView({ coins: 0, upgrades: {} }).rapid).toMatchObject({ level: 0, price: RAPID.price });
    expect(workshopView(full).rapid.price).toBeNull();
  });

  it('gets better and dearer with every level', () => {
    const isRising = (values: readonly number[]) => values.every((v, i) => i === 0 || v > (values[i - 1] ?? 0));
    expect(isRising(CANNON_LEVELS.map((l) => l.price)) && isRising(CANNON_LEVELS.map((l) => l.fireRate))).toBe(true);
    for (const id of HELPER_IDS) expect(isRising(HELPERS[id].levels.map((l) => l.price)) && isRising(HELPERS[id].levels.map((l) => l.amount))).toBe(true);
    for (const { strongHits } of CANNON_LEVELS) expect(CANNON_SKINS[strongHits]).toBeDefined();
  });

  it('has its texts in every locale', () => {
    const keys = HELPER_IDS.flatMap((id) => [`helper.${id}`, `helper.${id}.about`]);
    for (const source of Object.values(bundledLocaleSources)) {
      const { strings } = source as { strings: Record<string, string> };
      expect(keys.filter((key) => !strings[key])).toEqual([]);
    }
  });
});
