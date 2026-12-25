import { describe, expect, it } from 'vitest';
import { VARIETY } from '../../src/config/variety';
import { classicMode } from '../../src/core/modes/classic';
import { createSeededRng } from '../../src/core/rng';
import { GameSession, type SessionEvent } from '../../src/core/session';
import { planSwaps, positionsAt, restlessAt } from '../../src/core/swaps';
import type { VarietyRules } from '../../src/core/variety';
import { newVolley } from '../../src/core/volley';
import { ITEMS, PLAIN_VARIETY, RULES } from '../helpers';

/** Plays a whole round; `isRight` tells for each question whether to shoot the right option. */
function playRound(variety: Partial<VarietyRules>, isRight: (index: number) => boolean, wordsPerRound = 6, seed = 5) {
  const rules = { ...RULES, wordsPerRound, baseFallMs: 3000, minFallMs: 3000 };
  const session = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules, rng: createSeededRng(seed), variety: { ...PLAIN_VARIETY, ...variety } });
  const events: SessionEvent[] = [...session.start()];
  session.setTrigger(true);
  for (let i = 0; i < 5000 && session.state.phase !== 'over'; i++) {
    const { question, questionIndex, centres, removed } = session.state;
    const right = question?.correctLane ?? 0;
    const wrong = [0, 1, 2].find((lane) => lane !== right && !removed.includes(lane)) ?? right;
    session.aim(centres[isRight(questionIndex) ? right : wrong] ?? 0);
    events.push(...session.tick(20));
  }
  const of = <T extends SessionEvent['type']>(type: T) => events.filter((e): e is Extract<SessionEvent, { type: T }> => e.type === type);
  return { session, of };
}

describe('power-ups in a round', () => {
  it('come after enough right answers in a row and last one question', () => {
    const { of, session } = playRound({ streakForPower: 2 }, () => true, 5);
    expect(of('power')).toHaveLength(2);
    expect(session.state.correct).toBe(5);
  });

  it('start counting again after a mistake', () => {
    expect(playRound({ streakForPower: 2 }, (i) => i % 2 === 0).of('power')).toHaveLength(0);
  });

  it('take away a wrong option that bullets then pass', () => {
    const { of } = playRound({ streakForPower: 1, powerUpIds: ['bomb'] }, () => true, 4);
    expect(of('power')).toHaveLength(3);
    expect(of('gameOver')[0]?.correct).toBe(4);
  });
});

describe('boss', () => {
  const boss = { minWordsForBoss: 6 };

  it('comes for the last questions and falls after right answers', () => {
    const { of } = playRound(boss, () => true);
    expect(of('boss')).toEqual([{ type: 'boss', health: 2 }]);
    expect(of('bossHit').map((e) => e.health)).toEqual([1, 0]);
    expect(of('gameOver')[0]).toMatchObject({ boss: 'defeated', correct: 6 });
    expect(of('gameOver')[0]!.score - of('correct').reduce((sum, e) => sum + e.points, 0)).toBe(PLAIN_VARIETY.bossPoints);
  });

  it('escapes after a mistake', () => {
    expect(playRound(boss, (i) => i < 5).of('gameOver')[0]).toMatchObject({ boss: 'escaped' });
  });

  it('stays away from short rounds', () => {
    const { of } = playRound(boss, () => true, 5);
    expect(of('boss')).toEqual([]);
    expect(of('gameOver')[0]).toMatchObject({ boss: null });
  });
});

describe('boss with a shield', () => {
  const stone = { bossId: 'stone', minWordsForBoss: 0, bossFromStart: true, bossHealth: 2, bossShield: 2 };

  it('loses health only after the shield is broken', () => {
    const { of } = playRound(stone, () => true);
    expect(of('shield').map((e) => e.left)).toEqual([1, 0]);
    expect(of('bossHit').map((e) => e.health)).toEqual([1, 0]);
    expect(of('gameOver')[0]).toMatchObject({ boss: 'defeated', bossId: 'stone', correct: 4 });
  });

  it('has a whole shield again after a mistake, but not once it is broken', () => {
    const { of } = playRound(stone, (i) => i !== 1 && i !== 4, 7);
    expect(of('shield').map((e) => e.left)).toEqual([1, 2, 1, 0]);
    expect(of('gameOver')[0]).toMatchObject({ boss: 'defeated' });
  });
});

describe('fading options', () => {
  const lowest = (variety: Partial<VarietyRules>) => {
    const rules = { ...RULES, wordsPerRound: 2 };
    const session = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules, rng: createSeededRng(1), variety: { ...PLAIN_VARIETY, ...variety } });
    session.start();
    const seen = [session.state.visibility];
    while (session.state.phase === 'falling') {
      session.tick(20);
      if (session.state.phase === 'falling') seen.push(session.state.visibility);
    }
    return { seen, after: session.state.visibility };
  };
  const fade = { from: 0.3, to: 0.6, least: 0.1 };

  it('can be read first, then fade, and come back with the result', () => {
    const { seen, after } = lowest({ fade, bossFromStart: true, minWordsForBoss: 0 });
    expect(seen[0]).toBe(1);
    expect(Math.min(...seen)).toBeCloseTo(0.1);
    expect([...seen].sort((a, b) => b - a)).toEqual(seen);
    expect(after).toBe(1);
  });

  it('stay readable without the boss', () => {
    expect(Math.min(...lowest({ fade }).seen)).toBe(1);
  });
});

describe('golden question', () => {
  it('is worth more, once per round', () => {
    const points = (goldenFactor: number) => playRound({ goldenFactor }, () => true).of('correct').map((e) => e.points);
    const plain = points(1);
    const golden = points(3);
    const different = golden.filter((p, i) => p !== plain[i]);
    expect(different).toHaveLength(1);
    expect(golden.some((p, i) => p === (plain[i] ?? 0) * 3)).toBe(true);
  });
});

describe('swapping options', () => {
  const swaps = [{ a: 0, b: 2, from: 0.2, to: 0.4 }, { a: 0, b: 1, from: 0.5, to: 0.6 }];

  it('moves two options to each other’s place', () => {
    expect(positionsAt(0.2, 3, swaps)).toEqual([0.5, 1.5, 2.5]);
    expect(positionsAt(0.3, 3, swaps)[0]).toBeCloseTo(1.5);
    expect(positionsAt(0.45, 3, swaps)).toEqual([2.5, 1.5, 0.5]);
    expect(positionsAt(1, 3, swaps)).toEqual([1.5, 2.5, 0.5]);
  });

  it('can finish a swap that has begun', () => {
    expect(positionsAt(0.25, 3, swaps, true)).toEqual([2.5, 1.5, 0.5]);
  });

  it('always plans two different options, or nothing', () => {
    for (let seed = 0; seed < 50; seed++) {
      for (const { a, b } of planSwaps(3, { ...VARIETY, swapShare: 1 }, createSeededRng(seed))) expect(a).not.toBe(b);
    }
    expect(planSwaps(3, { ...VARIETY, swapShare: 0 }, createSeededRng(1))).toEqual([]);
  });

  it('can still be answered right by following the option', () => {
    expect(playRound({ swapShare: 1 }, () => true).session.state.correct).toBe(6);
  });

  it('has settings that do not overlap', () => {
    const [first = 0, second = 0] = VARIETY.swapStarts;
    expect(second - first).toBeGreaterThanOrEqual(VARIETY.swapLength);
  });
});

it('fires the bullets of a volley side by side with their own ids', () => {
  const volley = newVolley(7, 1.5, 0, { ...RULES, bulletsPerShot: 3 });
  expect(volley.map((b) => b.id)).toEqual([7, 8, 9]);
  expect(volley.map((b) => b.x)).toEqual([1.4, 1.5, 1.6]);
});

describe('cannon and helpers', () => {
  it('strong hits take two from the boss, never more than is left', () => {
    const { of } = playRound({ minWordsForBoss: 0, bossFromStart: true, bossHealth: 3, strongHits: 9 }, () => true);
    expect(of('bossHit').map((e) => [e.health, e.isStrong])).toEqual([[1, true], [0, true]]);
    expect(of('gameOver')[0]).toMatchObject({ boss: 'defeated', correct: 2 });
  });

  it('guards save plants from the first mistakes only', () => {
    const { of } = playRound({ plants: 3, guards: 1 }, (i) => i > 2);
    expect(of('guarded')).toHaveLength(1);
    expect(of('gameOver')[0]).toMatchObject({ plants: { saved: 1, total: 3 } });
  });

  it('a hint takes one wrong option away after a mistake, a few times', () => {
    const { of } = playRound({ hints: 1 }, (i) => i !== 0 && i !== 2);
    expect(of('hint')).toHaveLength(1);
    expect(playRound({ hints: 3 }, () => true).of('hint')).toHaveLength(0);
  });

  it('a head start brings the first power-up sooner, but not before an answer', () => {
    const firstPower = (startCharge: number) => {
      const { of } = playRound({ streakForPower: 3, startCharge }, () => true, 3);
      return of('power').length;
    };
    expect([firstPower(0), firstPower(1), firstPower(9)]).toEqual([0, 1, 1]);
  });
});

it('options tremble shortly before they trade places, not during or after', () => {
  const swaps = [{ a: 0, b: 2, from: 0.2, to: 0.4 }];
  expect(restlessAt(0.05, swaps, 0.1)).toEqual([]);
  expect(restlessAt(0.15, swaps, 0.1)).toEqual([0, 2]);
  expect(restlessAt(0.2, swaps, 0.1)).toEqual([]);
});
