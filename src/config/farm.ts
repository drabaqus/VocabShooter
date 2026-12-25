import type { Badge, FarmRules } from '../core/farm';
import { GOAL_IDS } from './goals';

/** Easy ones first, so the first days have something to reach. Never rename an id. */
export const BADGES: readonly Badge[] = [
  { id: 'first-sprout', icon: '🌱', stat: 'words', target: 1 },
  { id: 'first-order', icon: '📦', stat: 'orders', target: 1 },
  { id: 'ten-words', icon: '🧺', stat: 'words', target: 10 },
  { id: 'first-water', icon: '💧', stat: 'watered', target: 1 },
  { id: 'streak-3', icon: '🔥', stat: 'streak', target: 3 },
  { id: 'first-flower', icon: '🌸', stat: 'flowers', target: 1 },
  { id: 'streak-7', icon: '📅', stat: 'streak', target: 7 },
  { id: 'fifty-words', icon: '📚', stat: 'words', target: 50 },
  { id: 'landowner', icon: '🗺️', stat: 'plots', target: 3 },
  { id: 'ten-flowers', icon: '💐', stat: 'flowers', target: 10 },
  { id: 'waterer', icon: '🚿', stat: 'watered', target: 100 },
  { id: 'streak-30', icon: '🌙', stat: 'streak', target: 30 },
  { id: 'helper', icon: '🤝', stat: 'orders', target: 50 },
  { id: 'two-hundred-words', icon: '🎓', stat: 'words', target: 200 },
  { id: 'hundred-flowers', icon: '🌻', stat: 'flowers', target: 100 },
  { id: 'all-plots', icon: '🌍', stat: 'plots', target: GOAL_IDS.length },
  { id: 'streak-100', icon: '👑', stat: 'streak', target: 100 },
  { id: 'five-hundred-words', icon: '🏆', stat: 'words', target: 500 },
];

/** Coins only come from learning, steps of the path included, so the farm can never grow faster than the player's memory. */
export const FARM_RULES: FarmRules = {
  coinsForNewWord: 1,
  coinsForHarvest: { sprout: 2, bud: 3, flower: 5 },
  coinsForOrder: 5,
  coinsForPlotLevel: 20,
  coinsForBadge: 10,
  ordersPerDay: 3,
  orderSizes: { water: 5, mend: 3, plant: 5, practise: 10 },
  /** Flowers needed for each farm level; the first is where everyone starts. */
  levelFlowers: [0, 5, 15, 30, 60, 100, 160, 240, 350, 500],
  plotIds: GOAL_IDS,
  plotPrice: 200,
  plotLevelFlowers: [0, 3, 10, 25, 50],
  badges: BADGES,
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
  { id: 'tractor', icon: '🚜', price: 500, level: 7 },
  { id: 'boat', icon: '⛵', price: 700, level: 8 },
  { id: 'wheel', icon: '🎡', price: 1000, level: 9 },
  { id: 'castle', icon: '🏰', price: 1500, level: 10 },
];
