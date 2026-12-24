import { describe, expect, it } from 'vitest';
import { PRACTICE_GAMES, type PracticeGame } from '../../src/config/games';
import { hardestWords, type LearningView, type WordRecord } from '../../src/core/learning';
import { classicMode } from '../../src/core/modes/classic';
import { recallMode } from '../../src/core/modes/recall';
import { createSeededRng } from '../../src/core/rng';
import { GameSession, type SessionEvent } from '../../src/core/session';
import type { GameRules } from '../../src/core/types';
import type { VarietyRules } from '../../src/core/variety';
import { ITEMS, PLAIN_VARIETY, RULES } from '../helpers';

const record = (changes: Partial<WordRecord>): WordRecord => ({
  firstSeen: 0, lastSeen: 0, dueAt: 9, stabilityDays: 5, lapses: 0, correct: 4, lastCorrect: true, ...changes,
});

function play(rules: Partial<GameRules>, variety: Partial<VarietyRules>, isRight: (index: number) => boolean) {
  const session = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules: { ...RULES, ...rules }, rng: createSeededRng(4), variety: { ...PLAIN_VARIETY, ...variety } });
  const events: SessionEvent[] = [...session.start()];
  session.setTrigger(true);
  let falling = 0;
  for (let i = 0; i < 5000 && session.state.phase !== 'over'; i++) {
    const { question, questionIndex, phase } = session.state;
    if (phase === 'falling') falling += 20;
    const right = question?.correctLane ?? 0;
    session.aim((isRight(questionIndex) ? right : (right + 1) % 3) + 0.5);
    events.push(...session.tick(20));
  }
  return { state: session.state, falling, over: events.at(-1), asked: events.filter((e) => e.type === 'question').length };
}

describe('time limit', () => {
  it('ends the round once options have fallen that long, whatever the pauses', () => {
    const { falling, over, asked, state } = play({ timeLimitMs: 3000, wordsPerRound: 200, baseFallMs: 2000, minFallMs: 2000 }, {}, () => true);
    expect(falling).toBe(3000);
    expect(state.timeLeftMs).toBe(0);
    expect(over).toMatchObject({ type: 'gameOver', boss: null });
    // The word cut off by the clock is not held against the player.
    expect(over?.type === 'gameOver' && over.answered === over.correct && over.answered >= asked - 1).toBe(true);
  });

  it('is absent from other rounds', () => {
    expect(play({}, {}, () => true).state.timeLeftMs).toBeNull();
  });
});

describe('a boss for the whole round', () => {
  const battle = { bossFromStart: true, minWordsForBoss: 0, bossHealth: 4 };
  const rules = { wordsPerRound: 6, baseFallMs: 3000, minFallMs: 3000 };

  it('ends the round as soon as it is defeated', () => {
    expect(play(rules, battle, () => true).over).toMatchObject({ boss: 'defeated', answered: 4, correct: 4 });
    expect(play(rules, battle, (i) => i > 1).over).toMatchObject({ boss: 'defeated', answered: 6, correct: 4 });
  });

  it('escapes when the words run out', () => {
    expect(play(rules, battle, (i) => i > 2).over).toMatchObject({ boss: 'escaped', answered: 6, correct: 3 });
  });
});

describe('plants to defend', () => {
  const rules = { wordsPerRound: 6, baseFallMs: 3000, minFallMs: 3000 };

  it('are all saved without a mistake', () => {
    expect(play(rules, { plants: 3 }, () => true).over).toMatchObject({ plants: { saved: 3, total: 3 } });
  });

  it('go one by one, and losing all does not end the round', () => {
    expect(play(rules, { plants: 3 }, (i) => i !== 1).over).toMatchObject({ plants: { saved: 2, total: 3 } });
    expect(play(rules, { plants: 3 }, () => false).over).toMatchObject({ plants: { saved: 0, total: 3 }, answered: 6 });
  });
});

describe('hardest words', () => {
  const records: Record<string, WordRecord> = {
    apple: record({ stabilityDays: 40 }),
    banana: record({ lapses: 4 }),
    cat: record({ lastCorrect: false, lapses: 1 }),
    dog: record({ stabilityDays: 1 }),
  };
  const learning: LearningView = { now: () => 0, record: (id) => records[id], status: () => 'learning', newWordsLeft: () => 5 };
  const ids = ITEMS.map((i) => i.id);

  it('puts open mistakes first, then frequent ones, then fresh ones, without unknown words', () => {
    expect(hardestWords(ids, learning, 10)).toEqual(['cat', 'banana', 'dog', 'apple']);
    expect(hardestWords(ids, learning, 2)).toEqual(['cat', 'banana']);
  });

  it.each([classicMode, recallMode])('$id asks only those, with other words as wrong options', (mode) => {
    const askOnly = new Set(['cat', 'dog']);
    const asked: string[] = [];
    for (let i = 0; i < 8; i++) {
      const q = mode.nextQuestion({ items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(i), learning, askOnly }, asked);
      asked.push(q?.itemId ?? '');
    }
    expect(new Set(asked)).toEqual(askOnly);
  });
});

it.each(Object.entries<PracticeGame>(PRACTICE_GAMES))('%s can be won with the words it needs', (_id, game) => {
  const words = Math.min(game.hardestWords ?? Infinity, game.minWords);
  const { bossFromStart, bossHealth = 0 } = game.variety;
  // Every word may come twice, so there are enough questions to defeat the boss.
  if (bossFromStart) expect(words * RULES.maxAsksPerWord).toBeGreaterThanOrEqual(game.rules.wordsPerRound ?? 0);
  if (bossFromStart) expect(game.rules.wordsPerRound).toBeGreaterThan(bossHealth);
  expect(words).toBeGreaterThanOrEqual(10);
});
