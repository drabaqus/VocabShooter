import type { PlantStage } from '../learning/garden';

/** What one answer meant for the farm. */
export interface AnswerEvent {
  readonly correct: boolean;
  readonly isNew: boolean;
  /** The word was due for review. */
  readonly wasThirsty: boolean;
  /** The word's previous answer was wrong. */
  readonly wasMistake: boolean;
  /** Stage after the answer. */
  readonly stage: PlantStage;
}

/** What the player could do today; keeps impossible orders away. */
export interface OrderChances {
  readonly thirsty: number;
  readonly mistakes: number;
  readonly newWords: number;
}

interface OrderKind {
  /** How many of these the player could do today. */
  available(chances: OrderChances): number;
  counts(event: AnswerEvent): boolean;
}

/** Registry of daily orders, most useful for learning first. */
export const ORDER_KINDS = {
  water: { available: (c) => c.thirsty, counts: (e) => e.wasThirsty && !e.wasMistake },
  mend: { available: (c) => c.mistakes, counts: (e) => e.wasMistake },
  plant: { available: (c) => c.newWords, counts: (e) => e.isNew },
  practise: { available: () => Infinity, counts: () => true },
} as const satisfies Record<string, OrderKind>;

export type OrderId = keyof typeof ORDER_KINDS;
export const ORDER_IDS = Object.keys(ORDER_KINDS) as OrderId[];

export interface Order {
  readonly id: OrderId;
  readonly target: number;
  readonly done: number;
}

export const isOrderDone = (order: Order): boolean => order.done >= order.target;

/** Orders for a new day, sized to what is possible. */
export function newOrders(chances: OrderChances, sizes: Readonly<Record<OrderId, number>>, count: number): Order[] {
  return ORDER_IDS
    .map((id) => ({ id, target: Math.min(sizes[id], ORDER_KINDS[id].available(chances)), done: 0 }))
    .filter((order) => order.target > 0)
    .slice(0, count);
}

export function advanceOrder(order: Order, event: AnswerEvent): Order {
  if (!event.correct || isOrderDone(order) || !ORDER_KINDS[order.id].counts(event)) return order;
  return { ...order, done: order.done + 1 };
}
