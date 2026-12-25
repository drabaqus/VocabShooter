import { applyAnswer, badgeStats, buy, buyPlot, buyUpgrade, catchUp, farmLevel, isPlotOpen, NEW_FARM, newOrders, nextPlotPrice, plotLevel, type AnswerEvent, type BadgeStats, type FarmFacts, type FarmRules, type FarmState, type Order, type OrderChances, type Upgrade } from '../core/farm';
import { readFarm } from './readFarm';
import type { StorageService } from './StorageService';

export interface PlotView {
  readonly id: string;
  readonly isOpen: boolean;
  readonly level: number;
  readonly mostFlowers: number;
  /** Flowers needed for the next level; null at the highest one. */
  readonly nextLevelAt: number | null;
}

export interface FarmView {
  readonly coins: number;
  readonly level: number;
  readonly mostFlowers: number;
  /** Flowers needed for the next level; null at the highest one. */
  readonly nextLevelAt: number | null;
  readonly owned: readonly string[];
  /** Levels bought of each upgrade. */
  readonly upgrades: Readonly<Record<string, number>>;
  readonly orders: readonly Order[];
  readonly plots: readonly PlotView[];
  /** What the next plot costs. */
  readonly plotPrice: number;
  /** Ids of earned badges. */
  readonly badges: readonly string[];
  readonly stats: BadgeStats;
}

/** What the farm needs to know about the player's words. */
export interface FarmWords {
  today(): number;
  facts(): FarmFacts;
  chances(): OrderChances;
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
    const facts = this.refresh();
    const { state, rules } = this;
    const level = farmLevel(state.mostFlowers, rules);
    return {
      coins: state.coins,
      owned: state.owned,
      upgrades: state.upgrades,
      orders: state.orders,
      badges: state.badges,
      mostFlowers: state.mostFlowers,
      level,
      nextLevelAt: rules.levelFlowers[level] ?? null,
      plotPrice: nextPlotPrice(state, rules),
      stats: badgeStats(state, facts, rules),
      plots: rules.plotIds.map((id) => ({
        id,
        isOpen: isPlotOpen(state, id, facts),
        level: plotLevel(state, id, rules),
        mostFlowers: state.plotFlowers[id] ?? 0,
        nextLevelAt: rules.plotLevelFlowers[plotLevel(state, id, rules)] ?? null,
      })),
    };
  }

  /** Returns what this answer earned: coins, finished orders included, and new badges. */
  recordAnswer(event: AnswerEvent): { readonly coins: number; readonly badges: readonly string[] } {
    const { coins, badges } = this.state;
    this.save(applyAnswer(this.state, event, this.words.facts(), this.rules));
    return { coins: this.state.coins - coins, badges: this.state.badges.filter((id) => !badges.includes(id)) };
  }

  /** Coins that do not come from a single answer. */
  reward(coins: number): void {
    this.save({ ...this.state, coins: this.state.coins + coins });
  }

  buy(item: { readonly id: string; readonly price: number; readonly level: number }): boolean {
    return this.trySave(buy(this.state, item, this.rules));
  }

  buyUpgrade(upgrade: Upgrade): boolean {
    return this.trySave(buyUpgrade(this.state, upgrade));
  }

  buyPlot(id: string): boolean {
    return this.trySave(buyPlot(this.state, id, this.words.facts(), this.rules));
  }

  /** New orders on a new day; also counts what grew before this part of the farm existed. */
  private refresh(): FarmFacts {
    const facts = this.words.facts();
    const today = this.words.today();
    if (this.state.ordersDay !== today) {
      const orders = newOrders(this.words.chances(), this.rules.orderSizes, this.rules.ordersPerDay);
      this.save({ ...this.state, ordersDay: today, orders });
    }
    const next = catchUp(this.state, facts, this.rules);
    if (next !== this.state) this.save(next);
    return facts;
  }

  private trySave(state: FarmState | null): boolean {
    if (state !== null) this.save(state);
    return state !== null;
  }

  private save(state: FarmState): void {
    this.state = state;
    void this.storage.save(this.key, state);
  }
}
