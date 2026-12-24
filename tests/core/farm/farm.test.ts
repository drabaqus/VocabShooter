import { describe, expect, it } from 'vitest';
import { BADGES, DECORATIONS, FARM_RULES } from '../../../src/config/farm';
import { applyAnswer, buy, buyPlot, catchUp, coinsForAnswer, farmLevel, NEW_FARM, newOrders, type AnswerEvent, type FarmFacts, type FarmState } from '../../../src/core/farm';

const answer = (part: Partial<AnswerEvent>): AnswerEvent =>
  ({ correct: true, isNew: false, wasThirsty: false, wasMistake: false, stage: 'sprout', ...part });

const facts = (part: Partial<FarmFacts> = {}): FarmFacts =>
  ({ words: 0, flowers: 0, streak: 0, plotFlowers: {}, freePlots: ['everyday'], ...part });
/** Rules without badges, to look at one kind of reward at a time. */
const PLAIN = { ...FARM_RULES, badges: [] };

describe('farm coins', () => {
  it('pays for new words and reviews on time only', () => {
    const coins = (part: Partial<AnswerEvent>) => coinsForAnswer(answer(part), FARM_RULES);
    expect(coins({ isNew: true })).toBe(1);
    expect(coins({ wasThirsty: true, stage: 'flower' })).toBe(5);
    expect(coins({ stage: 'flower' })).toBe(0);
    expect(coins({ wasThirsty: true, wasMistake: true })).toBe(0);
    expect(coins({ wasThirsty: true, correct: false })).toBe(0);
  });
});

describe('daily orders', () => {
  const orders = (thirsty: number, mistakes: number, newWords: number) =>
    newOrders({ thirsty, mistakes, newWords }, FARM_RULES.orderSizes, 3).map((o) => [o.id, o.target]);

  it('never asks for more than is possible', () => {
    expect(orders(0, 0, 10)).toEqual([['plant', 5], ['practise', 10]]);
    expect(orders(2, 9, 10)).toEqual([['water', 2], ['mend', 3], ['plant', 5]]);
    expect(orders(0, 0, 0)).toEqual([['practise', 10]]);
  });

  it('pays once when an order is finished', () => {
    let farm: FarmState = { ...NEW_FARM, orders: newOrders({ thirsty: 0, mistakes: 2, newWords: 0 }, FARM_RULES.orderSizes, 1) };
    const fix = answer({ wasMistake: true });
    const coins = [fix, answer({}), { ...fix, correct: false }, fix, fix].map((event) => (farm = applyAnswer(farm, event, facts(), PLAIN)).coins);
    expect(coins).toEqual([0, 0, 0, 5, 5]);
  });
});

describe('farm level and shop', () => {
  it('never loses a level when words are forgotten', () => {
    const grown = applyAnswer(NEW_FARM, answer({}), facts({ flowers: 5 }), PLAIN);
    const later = applyAnswer(grown, answer({}), facts({ flowers: 2 }), PLAIN);
    expect(farmLevel(later.mostFlowers, FARM_RULES)).toBe(2);
    expect(farmLevel(0, FARM_RULES)).toBe(1);
  });

  it('sells only what is affordable, unlocked and not owned', () => {
    const item = { id: 'x', price: 20, level: 2 };
    expect(buy({ ...NEW_FARM, coins: 99 }, item, FARM_RULES)).toBeNull();
    expect(buy({ ...NEW_FARM, coins: 19, mostFlowers: 5 }, item, FARM_RULES)).toBeNull();
    const after = buy({ ...NEW_FARM, coins: 25, mostFlowers: 5 }, item, FARM_RULES);
    expect(after).toMatchObject({ coins: 5, owned: ['x'] });
    expect(buy({ ...after!, coins: 99 }, item, FARM_RULES)).toBeNull();
  });

  it('has a reachable level for every decoration', () => {
    for (const { level } of DECORATIONS) expect(level).toBeLessThanOrEqual(FARM_RULES.levelFlowers.length);
    expect(new Set(DECORATIONS.map((d) => d.id)).size).toBe(DECORATIONS.length);
  });
});

describe('plots', () => {
  it('opens with coins, once, and never sells a free one', () => {
    const rich = { ...NEW_FARM, coins: FARM_RULES.plotPrice + 1 };
    const after = buyPlot(rich, 'work', facts(), FARM_RULES);
    expect(after).toMatchObject({ coins: 1, plots: ['work'] });
    expect(buyPlot({ ...after!, coins: 999 }, 'work', facts(), FARM_RULES)).toBeNull();
    expect(buyPlot({ ...after!, coins: 2 * FARM_RULES.plotPrice - 1 }, 'travel', facts(), FARM_RULES)).toBeNull();
    expect(buyPlot({ ...after!, coins: 2 * FARM_RULES.plotPrice }, 'travel', facts(), FARM_RULES)).toMatchObject({ coins: 0 });
    expect(buyPlot(rich, 'everyday', facts(), FARM_RULES)).toBeNull();
    expect(buyPlot(rich, 'unknown', facts(), FARM_RULES)).toBeNull();
    expect(buyPlot(NEW_FARM, 'work', facts(), FARM_RULES)).toBeNull();
  });

  it('pays once for a plot level, even if flowers are lost and grown again', () => {
    let farm: FarmState = NEW_FARM;
    const coins = [2, 3, 1, 3].map((work) => (farm = applyAnswer(farm, answer({}), facts({ plotFlowers: { work } }), PLAIN)).coins);
    expect(coins).toEqual([0, 20, 20, 20]);
  });
});

describe('badges', () => {
  it('are earned once and kept', () => {
    const first = catchUp(NEW_FARM, facts({ words: 12, streak: 3 }), FARM_RULES);
    expect(first.badges).toEqual(['first-sprout', 'ten-words', 'streak-3']);
    expect(first.coins).toBe(3 * FARM_RULES.coinsForBadge);
    expect(catchUp(first, facts({ words: 12 }), FARM_RULES)).toBe(first);
  });

  it('have unique ids and can all be reached', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    for (const b of BADGES.filter(({ stat }) => stat === 'plots')) expect(b.target).toBeLessThanOrEqual(FARM_RULES.plotIds.length);
  });
});
