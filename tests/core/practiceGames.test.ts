import { describe, expect, it } from 'vitest';
import { PRACTICE_GAMES, type PracticeGame } from '../../src/config/games';
import type { LearningView, WordRecord } from '../../src/core/learning';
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

describe('a choice of words to ask', () => {
  const learning: LearningView = { now: () => 0, record: () => record({}), status: () => 'learning', newWordsLeft: () => 5 };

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

it.each(Object.entries<PracticeGame>(PRACTICE_GAMES))('%s is open from the start and can be won', (_id, game) => {
  const { bossFromStart, bossHealth = 0 } = game.variety;
  expect(game.minWords).toBe(0);
  if (bossFromStart) expect(game.rules.wordsPerRound).toBeGreaterThan(bossHealth);
});

describe('a word the player knows', () => {
  const start = (variety: Partial<VarietyRules> | null) => {
    const session = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(4), ...(variety && { variety: { ...PLAIN_VARIETY, ...variety } }) });
    session.start();
    return session;
  };

  it('is replaced by another one in the same place, for free', () => {
    const session = start({});
    const first = session.state.question?.itemId;
    expect(session.skipKnown().map((e) => e.type)).toEqual(['known', 'question']);
    expect(session.state).toMatchObject({ questionIndex: 0, score: 0, correct: 0, streak: 0, progress: 0 });
    expect(session.state.question?.itemId).not.toBe(first);
  });

  it('does not heal or call the boss again', () => {
    const session = start({ bossFromStart: true, minWordsForBoss: 0, bossHealth: 3 });
    expect(session.skipKnown().map((e) => e.type)).toEqual(['known', 'question']);
    expect(session.state.bossHealth).toBe(3);
  });

  it('cannot be passed over in a test, nor between questions', () => {
    expect(start(null).skipKnown()).toEqual([]);
    const session = start({});
    for (let i = 0; i < 30 && session.state.phase === 'falling'; i++) session.tick(100);
    expect(session.state.phase).toBe('feedback');
    expect(session.skipKnown()).toEqual([]);
  });
});
