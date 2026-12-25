import { NEW_FARM, ORDER_IDS, type FarmState, type Order } from '../core/farm';

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const count = (v: unknown): number => (isCount(v) ? v : 0);
const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((id): id is string => typeof id === 'string') : []);
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const counts = (v: unknown): Record<string, number> => Object.fromEntries(Object.entries(isObject(v) ? v : {}).map(([id, n]) => [id, count(n)]));
const isOrder = (v: unknown): v is Order =>
  isObject(v) && ORDER_IDS.some((id) => id === v['id']) && isCount(v['target']) && isCount(v['done']);

/** Keeps the parts of a saved farm that are intact; parts added later start empty. */
export function readFarm(saved: unknown): FarmState {
  if (!isObject(saved)) return NEW_FARM;
  const { orders } = saved;
  return {
    coins: count(saved['coins']),
    owned: ids(saved['owned']),
    mostFlowers: count(saved['mostFlowers']),
    ordersDay: Array.isArray(orders) ? count(saved['ordersDay']) : 0,
    orders: Array.isArray(orders) ? orders.filter(isOrder) : [],
    plots: ids(saved['plots']),
    plotFlowers: counts(saved['plotFlowers']),
    watered: count(saved['watered']),
    ordersDone: count(saved['ordersDone']),
    badges: ids(saved['badges']),
    upgrades: counts(saved['upgrades']),
  };
}
