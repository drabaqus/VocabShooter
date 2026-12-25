import type { FarmState } from './farm';

/** Something bought in levels: `prices[0]` is what the first level costs. */
export interface Upgrade {
  readonly id: string;
  readonly prices: readonly number[];
}

/** Levels bought so far; 0 before the first. */
export function boughtLevels(state: Pick<FarmState, 'upgrades'>, { id, prices }: Upgrade): number {
  return Math.min(prices.length, Math.floor(state.upgrades[id] ?? 0));
}

/** Null at the highest level. */
export function nextPrice(state: Pick<FarmState, 'upgrades'>, upgrade: Upgrade): number | null {
  return upgrade.prices[boughtLevels(state, upgrade)] ?? null;
}

/** The state after buying the next level, or null when there is none or it is too expensive. */
export function buyUpgrade(state: FarmState, upgrade: Upgrade): FarmState | null {
  const price = nextPrice(state, upgrade);
  if (price === null || state.coins < price) return null;
  return { ...state, coins: state.coins - price, upgrades: { ...state.upgrades, [upgrade.id]: boughtLevels(state, upgrade) + 1 } };
}
