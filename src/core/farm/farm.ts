import type { PlantStage } from '../learning/garden';
import { advanceOrder, isOrderDone, type AnswerEvent, type Order, type OrderId } from './orders';

/** Tunable numbers of the farm; values live in src/config. */
export interface FarmRules {
  readonly coinsForNewWord: number;
  /** For a thirsty word answered right, by its stage afterwards. */
  readonly coinsForHarvest: Readonly<Record<PlantStage, number>>;
  readonly coinsForOrder: number;
  readonly ordersPerDay: number;
  readonly orderSizes: Readonly<Record<OrderId, number>>;
  readonly levelFlowers: readonly number[];
}

export interface FarmState {
  readonly coins: number;
  /** Ids of bought decorations. */
  readonly owned: readonly string[];
  /** Most flowers ever, so forgetting a word never takes a level away. */
  readonly mostFlowers: number;
  readonly ordersDay: number;
  readonly orders: readonly Order[];
}

export const NEW_FARM: FarmState = { coins: 0, owned: [], mostFlowers: 0, ordersDay: 0, orders: [] };

/**
 * Coins for one answer. Words that are not due yet earn nothing, so repeating easy words
 * does not pay. Neither do corrected mistakes, or answering wrong on purpose would.
 */
export function coinsForAnswer(event: AnswerEvent, rules: FarmRules): number {
  if (!event.correct) return 0;
  if (event.isNew) return rules.coinsForNewWord;
  return event.wasThirsty && !event.wasMistake ? rules.coinsForHarvest[event.stage] : 0;
}

export function applyAnswer(state: FarmState, event: AnswerEvent, flowers: number, rules: FarmRules): FarmState {
  const orders = state.orders.map((order) => advanceOrder(order, event));
  const finished = orders.filter((order, i) => isOrderDone(order) && order !== state.orders[i]).length;
  return {
    ...state,
    orders,
    coins: state.coins + coinsForAnswer(event, rules) + finished * rules.coinsForOrder,
    mostFlowers: Math.max(state.mostFlowers, flowers),
  };
}

/** Farm level, counted from 1. */
export function farmLevel(mostFlowers: number, rules: FarmRules): number {
  return rules.levelFlowers.filter((needed) => mostFlowers >= needed).length;
}

/** The state after buying, or null when the item is owned, locked or too expensive. */
export function buy(
  state: FarmState,
  item: { readonly id: string; readonly price: number; readonly level: number },
  rules: FarmRules,
): FarmState | null {
  const allowed = !state.owned.includes(item.id) && state.coins >= item.price && farmLevel(state.mostFlowers, rules) >= item.level;
  return allowed ? { ...state, coins: state.coins - item.price, owned: [...state.owned, item.id] } : null;
}
