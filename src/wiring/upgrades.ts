import { CANNON_ID, CANNON_LEVELS, HELPER_IDS, HELPERS, RAPID, RAPID_ID } from '../config/upgrades';
import { boughtLevels, nextPrice, type FarmState, type Upgrade } from '../core/farm';
import type { GameRules, VarietyRules } from '../core';
import type { WorkshopView } from '../ui/pages/MenuPage';

type Bought = Pick<FarmState, 'upgrades' | 'coins'>;

/** Everything that can be bought in levels. */
export const UPGRADES: ReadonlyMap<string, Upgrade> = new Map([
  { id: CANNON_ID, prices: CANNON_LEVELS.slice(1).map(({ price }) => price) },
  { id: RAPID_ID, prices: [RAPID.price] },
  ...HELPER_IDS.map((id) => ({ id, prices: HELPERS[id].levels.map(({ price }) => price) })),
].map((upgrade) => [upgrade.id, upgrade]));

const levelsOf = (farm: Bought, id: string): number => {
  const upgrade = UPGRADES.get(id);
  return upgrade === undefined ? 0 : boughtLevels(farm, upgrade);
};
const priceOf = (farm: Bought, id: string): number | null => {
  const upgrade = UPGRADES.get(id);
  return upgrade === undefined ? null : nextPrice(farm, upgrade);
};

/** What the player bought, as changes to the rules of a round. */
export interface Gear {
  readonly variety: Partial<VarietyRules>;
  apply(rules: GameRules): GameRules;
}

export function gearOf(farm: Bought): Gear {
  const cannon = CANNON_LEVELS[levelsOf(farm, CANNON_ID)];
  const helpers = HELPER_IDS.map((id) => [HELPERS[id].rule, HELPERS[id].levels[levelsOf(farm, id) - 1]?.amount ?? 0]);
  return {
    variety: { strongHits: cannon?.strongHits ?? 0, ...Object.fromEntries(helpers) },
    apply: (rules) => {
      const rate = cannon?.fireRate ?? 1;
      const held = rules.fireIntervalMs / rate;
      const fireIntervalMs = levelsOf(farm, RAPID_ID) > 0 ? Math.min(held, Math.max(RAPID.leastIntervalMs, held / RAPID.fireRate)) : held;
      return { ...rules, fireIntervalMs, tapIntervalMs: rules.tapIntervalMs / rate };
    },
  };
}

/** Index of the cannon's look. */
export const cannonSkin = (farm: Bought): number => CANNON_LEVELS[levelsOf(farm, CANNON_ID)]?.strongHits ?? 0;

export function workshopView(farm: Bought): WorkshopView {
  const cannonLevel = levelsOf(farm, CANNON_ID);
  return {
    coins: farm.coins,
    cannon: {
      id: CANNON_ID,
      level: cannonLevel + 1,
      maxLevel: CANNON_LEVELS.length,
      price: priceOf(farm, CANNON_ID),
      skin: cannonSkin(farm),
      now: CANNON_LEVELS[cannonLevel] ?? null,
      next: CANNON_LEVELS[cannonLevel + 1] ?? null,
    },
    rapid: { id: RAPID_ID, level: levelsOf(farm, RAPID_ID), maxLevel: 1, price: priceOf(farm, RAPID_ID) },
    helpers: HELPER_IDS.map((id) => {
      const { icon, levels } = HELPERS[id];
      const level = levelsOf(farm, id);
      return { id, icon, level, maxLevel: levels.length, price: priceOf(farm, id), amount: levels[level - 1]?.amount ?? null, nextAmount: levels[level]?.amount ?? null };
    }),
  };
}

export const canUpgrade = (farm: Bought): boolean => [...UPGRADES.keys()].some((id) => (priceOf(farm, id) ?? Infinity) <= farm.coins);
