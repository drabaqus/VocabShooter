import { describe, expect, it } from 'vitest';
import { DECORATIONS, FARM_RULES } from '../../../src/config/farm';
import { applyAnswer, buy, coinsForAnswer, farmLevel, NEW_FARM, newOrders, type AnswerEvent, type FarmState } from '../../../src/core/farm';

const answer = (part: Partial<AnswerEvent>): AnswerEvent =>
  ({ correct: true, isNew: false, wasThirsty: false, wasMistake: false, stage: 'sprout', ...part });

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
    const coins = [fix, answer({}), { ...fix, correct: false }, fix, fix].map((event) => (farm = applyAnswer(farm, event, 0, FARM_RULES)).coins);
    expect(coins).toEqual([0, 0, 0, 5, 5]);
  });
});

describe('farm level and shop', () => {
  it('never loses a level when words are forgotten', () => {
    const grown = applyAnswer(NEW_FARM, answer({}), 5, FARM_RULES);
    const later = applyAnswer(grown, answer({}), 2, FARM_RULES);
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
