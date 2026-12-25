import type { PlantStage } from '../learning/garden';
import { newBadges, type Badge, type BadgeStats } from './badges';
import { advanceOrder, isOrderDone, type AnswerEvent, type Order, type OrderId } from './orders';

/** Tunable numbers of the farm; values live in src/config. */
export interface FarmRules {
  readonly coinsForNewWord: number;
  /** For a thirsty word answered right, by its stage afterwards. */
  readonly coinsForHarvest: Readonly<Record<PlantStage, number>>;
  readonly coinsForOrder: number;
  readonly coinsForPlotLevel: number;
  readonly coinsForBadge: number;
  readonly ordersPerDay: number;
  readonly orderSizes: Readonly<Record<OrderId, number>>;
  readonly levelFlowers: readonly number[];
  readonly plotIds: readonly string[];
  /** Price of the first plot; every further one costs this much more. */
  readonly plotPrice: number;
  readonly plotLevelFlowers: readonly number[];
  readonly badges: readonly Badge[];
}

export interface FarmState {
  readonly coins: number;
  /** Ids of bought decorations. */
  readonly owned: readonly string[];
  /** Most flowers ever, so forgetting a word never takes a level away. */
  readonly mostFlowers: number;
  readonly ordersDay: number;
  readonly orders: readonly Order[];
  /** Ids of bought plots. */
  readonly plots: readonly string[];
  /** Most flowers ever in each plot. */
  readonly plotFlowers: Readonly<Record<string, number>>;
  readonly watered: number;
  readonly ordersDone: number;
  readonly badges: readonly string[];
  /** Levels bought of each upgrade, see ./upgrades. */
  readonly upgrades: Readonly<Record<string, number>>;
}

export const NEW_FARM: FarmState = {
  coins: 0, owned: [], mostFlowers: 0, ordersDay: 0, orders: [], plots: [], plotFlowers: {}, watered: 0, ordersDone: 0, badges: [], upgrades: {},
};

/** What the farm must know about the player's words right now. */
export interface FarmFacts {
  readonly words: number;
  readonly flowers: number;
  readonly streak: number;
  readonly plotFlowers: Readonly<Record<string, number>>;
  /** Plots that are open without buying: the base words and the player's goal. */
  readonly freePlots: readonly string[];
}

const levelOf = (flowers: number, needed: readonly number[]): number => needed.filter((n) => flowers >= n).length;

/** Farm level, counted from 1. */
export function farmLevel(mostFlowers: number, rules: FarmRules): number {
  return levelOf(mostFlowers, rules.levelFlowers);
}

export function plotLevel(state: FarmState, id: string, rules: FarmRules): number {
  return levelOf(state.plotFlowers[id] ?? 0, rules.plotLevelFlowers);
}

export function isPlotOpen(state: FarmState, id: string, facts: FarmFacts): boolean {
  return state.plots.includes(id) || facts.freePlots.includes(id);
}

export function badgeStats(state: FarmState, facts: FarmFacts, rules: FarmRules): BadgeStats {
  return {
    words: facts.words,
    flowers: state.mostFlowers,
    streak: facts.streak,
    watered: state.watered,
    orders: state.ordersDone,
    plots: rules.plotIds.filter((id) => isPlotOpen(state, id, facts)).length,
  };
}

/** Takes over grown flowers and hands out badges. Returns the same object when nothing changed. */
export function catchUp(state: FarmState, facts: FarmFacts, rules: FarmRules): FarmState {
  const grown = rules.plotIds.filter((id) => (facts.plotFlowers[id] ?? 0) > (state.plotFlowers[id] ?? 0));
  const next: FarmState = {
    ...state,
    mostFlowers: Math.max(state.mostFlowers, facts.flowers),
    plotFlowers: { ...state.plotFlowers, ...Object.fromEntries(grown.map((id) => [id, facts.plotFlowers[id] ?? 0])) },
  };
  const badges = newBadges(rules.badges, state.badges, badgeStats(next, facts, rules));
  if (badges.length === 0) return grown.length === 0 && next.mostFlowers === state.mostFlowers ? state : next;
  return { ...next, coins: next.coins + badges.length * rules.coinsForBadge, badges: [...state.badges, ...badges.map((b) => b.id)] };
}

const isWatering = (event: AnswerEvent): boolean => event.correct && event.wasThirsty && !event.wasMistake;

/**
 * Coins for one answer. Words that are not due yet earn nothing, so repeating easy words
 * does not pay. Neither do corrected mistakes, or answering wrong on purpose would.
 */
export function coinsForAnswer(event: AnswerEvent, rules: FarmRules): number {
  if (event.correct && event.isNew) return rules.coinsForNewWord;
  return isWatering(event) ? rules.coinsForHarvest[event.stage] : 0;
}

export function applyAnswer(state: FarmState, event: AnswerEvent, facts: FarmFacts, rules: FarmRules): FarmState {
  const orders = state.orders.map((order) => advanceOrder(order, event));
  const finished = orders.filter((order, i) => isOrderDone(order) && order !== state.orders[i]).length;
  const next = catchUp({
    ...state,
    orders,
    coins: state.coins + coinsForAnswer(event, rules) + finished * rules.coinsForOrder,
    ordersDone: state.ordersDone + finished,
    watered: state.watered + Number(isWatering(event)),
  }, facts, rules);
  const levelUps = rules.plotIds.reduce((sum, id) => sum + plotLevel(next, id, rules) - plotLevel(state, id, rules), 0);
  return { ...next, coins: next.coins + levelUps * rules.coinsForPlotLevel };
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

export function nextPlotPrice(state: FarmState, rules: FarmRules): number {
  return rules.plotPrice * (state.plots.length + 1);
}

/** The state after buying a plot, or null when it is unknown, open already or too expensive. */
export function buyPlot(state: FarmState, id: string, facts: FarmFacts, rules: FarmRules): FarmState | null {
  const price = nextPlotPrice(state, rules);
  const allowed = rules.plotIds.includes(id) && !isPlotOpen(state, id, facts) && state.coins >= price;
  return allowed ? { ...state, coins: state.coins - price, plots: [...state.plots, id] } : null;
}
