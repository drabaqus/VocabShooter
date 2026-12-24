import type { FarmRules } from '../core/farm';

/** Coins only come from learning, so the farm can never grow faster than the player's memory. */
export const FARM_RULES: FarmRules = {
  coinsForNewWord: 1,
  coinsForHarvest: { sprout: 2, bud: 3, flower: 5 },
  coinsForOrder: 5,
  ordersPerDay: 3,
  orderSizes: { water: 5, mend: 3, plant: 5, practise: 10 },
  /** Flowers needed for each farm level; the first is where everyone starts. */
  levelFlowers: [0, 5, 15, 30, 60, 100],
};

export interface Decoration {
  readonly id: string;
  readonly icon: string;
  readonly price: number;
  /** Farm level that unlocks it, counted from 1. */
  readonly level: number;
}

/** Things to buy for the farm. They are only for looks. Never rename an id: players own them by id. */
export const DECORATIONS: readonly Decoration[] = [
  { id: 'mushroom', icon: '🍄', price: 20, level: 1 },
  { id: 'butterfly', icon: '🦋', price: 30, level: 1 },
  { id: 'chicken', icon: '🐔', price: 50, level: 1 },
  { id: 'bee', icon: '🐝', price: 60, level: 2 },
  { id: 'rabbit', icon: '🐇', price: 80, level: 2 },
  { id: 'tree', icon: '🌳', price: 120, level: 3 },
  { id: 'sheep', icon: '🐑', price: 150, level: 3 },
  { id: 'fountain', icon: '⛲', price: 200, level: 4 },
  { id: 'horse', icon: '🐴', price: 260, level: 5 },
  { id: 'house', icon: '🏡', price: 400, level: 6 },
];
