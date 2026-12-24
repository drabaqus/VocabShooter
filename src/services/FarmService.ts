import { applyAnswer, buy, farmLevel, NEW_FARM, newOrders, ORDER_IDS, type AnswerEvent, type FarmRules, type FarmState, type Order, type OrderChances } from '../core/farm';
import type { StorageService } from './StorageService';

export interface FarmView {
  readonly coins: number;
  readonly level: number;
  readonly mostFlowers: number;
  /** Flowers needed for the next level; null at the highest one. */
  readonly nextLevelAt: number | null;
  readonly owned: readonly string[];
  readonly orders: readonly Order[];
}

/** What the farm needs to know about the player's words. */
export interface FarmWords {
  today(): number;
  flowers(): number;
  chances(): OrderChances;
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isOrder = (v: Partial<Order> | null): v is Order =>
  typeof v === 'object' && v !== null && ORDER_IDS.some((id) => id === v.id) && isCount(v.target) && isCount(v.done);

/** Keeps the parts of a saved farm that are intact. */
function readFarm(saved: unknown): FarmState {
  if (typeof saved !== 'object' || saved === null) return NEW_FARM;
  const { coins, owned, mostFlowers, ordersDay, orders } = saved as Partial<Record<keyof FarmState, unknown>>;
  return {
    coins: isCount(coins) ? coins : 0,
    owned: Array.isArray(owned) ? owned.filter((id): id is string => typeof id === 'string') : [],
    mostFlowers: isCount(mostFlowers) ? mostFlowers : 0,
    ordersDay: isCount(ordersDay) && Array.isArray(orders) ? ordersDay : 0,
    orders: Array.isArray(orders) ? orders.filter(isOrder) : [],
  };
}

/** Keeps and saves the farm. All rules live in core/farm. */
export class FarmService {
  private state = NEW_FARM;

  constructor(
    private readonly storage: StorageService,
    private readonly key: string,
    private readonly rules: FarmRules,
    private readonly words: FarmWords,
  ) {}

  async load(): Promise<void> {
    this.state = readFarm(await this.storage.load<unknown>(this.key));
  }

  view(): FarmView {
    this.refresh();
    const { coins, owned, orders, mostFlowers } = this.state;
    const level = farmLevel(mostFlowers, this.rules);
    return { coins, owned, orders, mostFlowers, level, nextLevelAt: this.rules.levelFlowers[level] ?? null };
  }

  /** Returns the coins this answer earned, finished orders included. */
  recordAnswer(event: AnswerEvent): number {
    this.refresh();
    const before = this.state.coins;
    this.save(applyAnswer(this.state, event, this.words.flowers(), this.rules));
    return this.state.coins - before;
  }

  buy(item: { readonly id: string; readonly price: number; readonly level: number }): boolean {
    const after = buy(this.state, item, this.rules);
    if (after !== null) this.save(after);
    return after !== null;
  }

  /** New orders on a new day; also counts flowers grown before the farm existed. */
  private refresh(): void {
    const today = this.words.today();
    const mostFlowers = Math.max(this.state.mostFlowers, this.words.flowers());
    if (this.state.ordersDay !== today) {
      const orders = newOrders(this.words.chances(), this.rules.orderSizes, this.rules.ordersPerDay);
      this.save({ ...this.state, mostFlowers, ordersDay: today, orders });
    } else if (mostFlowers !== this.state.mostFlowers) this.save({ ...this.state, mostFlowers });
  }

  private save(state: FarmState): void {
    this.state = state;
    void this.storage.save(this.key, state);
  }
}
