import { describe, expect, it } from 'vitest';
import { GameSession, type SessionEvent } from '../../src/core/session';
import type { LearningView } from '../../src/core/learning/memory';
import { classicMode } from '../../src/core/modes/classic';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, RULES } from '../helpers';

function newSession(items = ITEMS, rules = RULES, triggerHeld = true) {
  const session = new GameSession(classicMode, { items, nativeLanguage: 'fa', rules, rng: createSeededRng(9) });
  session.setTrigger(triggerHeld);
  return session;
}

const hitsFor = (n: number) => ({ new: n, mistake: n, learning: n, strong: n });

function runFor(session: GameSession, ms: number, step = 20): SessionEvent[] {
  const events: SessionEvent[] = [];
  for (let t = 0; t < ms; t += step) events.push(...session.tick(step));
  return events;
}

function runUntil(session: GameSession, type: SessionEvent['type'], limitMs = 5000): SessionEvent[] {
  const events: SessionEvent[] = [];
  for (let t = 0; t < limitMs; t += 20) {
    events.push(...session.tick(20));
    if (events.some((e) => e.type === type)) return events;
  }
  throw new Error(`no ${type} event within ${limitMs} ms`);
}

describe('GameSession', () => {
  it('starts with a falling question, aiming at the middle lane', () => {
    const s = newSession();
    expect(s.start()[0]?.type).toBe('question');
    expect(s.state.phase).toBe('falling');
    expect(s.state.cannonX).toBe(1.5);
    expect(s.state.hits).toEqual([0, 0, 0]);
    expect(s.start()).toEqual([]);
  });

  it('never fires untouched, and the unanswered word counts as missed', () => {
    const s = newSession(ITEMS, RULES, false);
    s.start();
    const events = runFor(s, RULES.baseFallMs + 40);
    expect(events.some((e) => e.type === 'fired')).toBe(false);
    expect(events.some((e) => e.type === 'missed')).toBe(true);
    expect(s.state.phase).toBe('feedback');
  });

  it('fires shortly after a touch and stops when it ends', () => {
    const s = newSession(ITEMS, { ...RULES, firstShotDelayMs: 1000, triggerDelayMs: 60 }, false);
    s.start();
    s.setTrigger(true);
    expect(runFor(s, 40).filter((e) => e.type === 'fired')).toEqual([]);
    expect(runFor(s, 20).filter((e) => e.type === 'fired')).toHaveLength(1);
    s.setTrigger(false);
    expect(runFor(s, 300).filter((e) => e.type === 'fired')).toEqual([]);
  });

  it('fires where the player points for a tap, but not between two questions', () => {
    const s = newSession(ITEMS, { ...RULES, cannonSpeed: 5, hitsToSelect: hitsFor(1) }, false);
    s.start();
    s.aim(0.5);
    s.tapTrigger();
    const shot = runUntil(s, 'fired').find((e) => e.type === 'fired');
    expect(shot).toEqual({ type: 'fired', x: 0.5 });
    runUntil(s, 'question');
    expect(s.state.phase).toBe('falling');
    runFor(s, RULES.baseFallMs - 100);
    runUntil(s, 'missed');
    s.tapTrigger();
    expect(runFor(s, RULES.mistakeFeedbackMs + 200).some((e) => e.type === 'fired')).toBe(false);
  });

  it('fires at the configured rate while the trigger is held', () => {
    const s = newSession();
    s.start();
    const fired = runFor(s, 300).filter((e) => e.type === 'fired');
    expect(fired).toHaveLength(3);
    expect(fired.every((e) => e.type === 'fired' && e.x === 1.5)).toBe(true);
  });

  it('waits before the first shot of each question', () => {
    const s = newSession(ITEMS, { ...RULES, firstShotDelayMs: 200 });
    s.start();
    expect(runFor(s, 180).filter((e) => e.type === 'fired')).toEqual([]);
    expect(runFor(s, 40).filter((e) => e.type === 'fired')).toHaveLength(1);
  });

  it('bullets fly up and hit the aimed option', () => {
    const s = newSession();
    s.start();
    s.tick(20);
    expect(s.state.bullets.length).toBe(1);
    const hit = runUntil(s, 'hit').find((e) => e.type === 'hit');
    expect(hit).toEqual({ type: 'hit', lane: 1, hits: 1, hitsNeeded: RULES.hitsToSelect.new });
    expect(s.state.hits[1]).toBe(1);
  });

  it('selects the option after enough hits and scores a correct one', () => {
    const s = newSession();
    s.start();
    const lane = s.state.question!.correctLane;
    s.aim(lane + 0.5);
    const events = runUntil(s, 'correct');
    expect(events.filter((e) => e.type === 'hit')).toHaveLength(RULES.hitsToSelect.new);
    expect(events.at(-1)).toEqual({ type: 'correct', lane, points: 10 });
    expect(s.state.score).toBe(10);
    expect(s.state.phase).toBe('feedback');
    expect(s.state.bullets).toEqual([]);
  });

  it('breaks an option of a strong word with fewer hits', () => {
    const learning: LearningView = { now: () => 0, record: () => undefined, newWordsLeft: () => 0, status: () => 'strong' };
    const s = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(9), learning });
    s.setTrigger(true);
    s.start();
    // Any option, right or wrong, needs the same number of hits.
    s.aim(((s.state.question!.correctLane + 1) % RULES.laneCount) + 0.5);
    expect(runUntil(s, 'wrong').filter((e) => e.type === 'hit')).toHaveLength(RULES.hitsToSelect.strong);
  });

  it('stops firing during feedback, then asks the next question', () => {
    const s = newSession();
    s.start();
    s.aim(s.state.question!.correctLane + 0.5);
    runUntil(s, 'correct');
    const events = runFor(s, RULES.feedbackMs);
    expect(events.filter((e) => e.type === 'fired')).toEqual([]);
    expect(events.filter((e) => e.type === 'question')).toHaveLength(1);
    expect(s.state.hits).toEqual([0, 0, 0]);
  });

  it('resets the streak and pauses longer when a wrong option is selected', () => {
    const s = newSession();
    s.start();
    const correct = s.state.question!.correctLane;
    const wrong = (correct + 1) % RULES.laneCount;
    s.aim(wrong + 0.5);
    const last = runUntil(s, 'wrong').at(-1);
    expect(last).toEqual({ type: 'wrong', lane: wrong, correctLane: correct });
    expect(s.state.correct).toBe(0);
    expect(s.state.streak).toBe(0);
    expect(runFor(s, RULES.feedbackMs).some((e) => e.type === 'question')).toBe(false);
    expect(runFor(s, RULES.mistakeFeedbackMs - RULES.feedbackMs).some((e) => e.type === 'question')).toBe(true);
  });

  it('keeps hits per lane when the player switches aim', () => {
    const s = newSession(ITEMS, { ...RULES, hitsToSelect: hitsFor(100) });
    s.start();
    s.aim(0.5);
    runUntil(s, 'hit');
    s.aim(2.5);
    runFor(s, 400);
    expect(s.state.hits[0]).toBeGreaterThan(0);
    expect(s.state.hits[2]).toBeGreaterThan(0);
  });

  it('glides to any position at the configured speed', () => {
    const s = newSession(ITEMS, { ...RULES, cannonSpeed: 5 });
    s.start();
    s.aim(2.2);
    s.tick(100);
    expect(s.state.cannonX).toBeCloseTo(2);
    s.tick(100);
    expect(s.state.cannonX).toBe(2.2);
  });

  it('keeps the cannon on the field and ignores a non-number', () => {
    const s = newSession();
    s.start();
    s.aim(99);
    s.tick(100);
    expect(s.state.cannonX).toBe(RULES.laneCount);
    s.aim(-5);
    s.tick(100);
    expect(s.state.cannonX).toBe(0);
    s.aim(Number.NaN);
    s.tick(100);
    expect(s.state.cannonX).toBe(0);
  });

  it('hits nothing while the cannon rests between two options', () => {
    const s = newSession();
    s.start();
    s.aim(1);
    const events = runFor(s, RULES.baseFallMs - 40);
    expect(events.some((e) => e.type === 'fired')).toBe(true);
    expect(events.some((e) => e.type === 'hit')).toBe(false);
    // Stray bullets leave the field instead of piling up.
    expect(s.state.bullets.length).toBeLessThan(4);
  });

  it('counts a miss when options reach the bottom unselected', () => {
    const s = newSession(ITEMS, { ...RULES, hitsToSelect: hitsFor(1000) });
    s.start();
    const events = runFor(s, RULES.baseFallMs + 40);
    expect(events.some((e) => e.type === 'missed')).toBe(true);
    expect(s.state.phase).toBe('feedback');
  });

  it('caps a long frame so a question cannot be skipped', () => {
    const s = newSession();
    s.start();
    s.tick(60_000);
    expect(s.state.progress).toBeCloseTo(RULES.maxTickMs / RULES.baseFallMs);
  });

  it('ends after a full round, even when every word was missed', () => {
    const s = newSession(ITEMS, { ...RULES, hitsToSelect: hitsFor(1000) });
    s.start();
    const over = runFor(s, 10_000).find((e) => e.type === 'gameOver');
    expect(over).toEqual({ type: 'gameOver', score: 0, correct: 0, answered: RULES.wordsPerRound, boss: null, bossId: null, plants: null });
    expect(s.state.phase).toBe('over');
    expect(s.tick(1000)).toEqual([]);
  });

  it('ends at once when content cannot fill the lanes', () => {
    const s = newSession(ITEMS.slice(0, 2));
    expect(s.start()[0]?.type).toBe('gameOver');
  });
});

describe('pace', () => {
  const start = (rules: Partial<typeof RULES>) => {
    const session = new GameSession(classicMode, { items: ITEMS, nativeLanguage: 'fa', rules: { ...RULES, ...rules }, rng: createSeededRng(1) });
    session.start();
    return session;
  };
  const shots = (session: GameSession, ms: number): number => {
    let count = 0;
    for (let i = 0; i < ms / 10; i++) count += session.tick(10).filter((e) => e.type === 'fired').length;
    return count;
  };

  it('changes the fall at once, in the middle of a question', () => {
    const session = start({});
    session.tick(100);
    expect(session.state.progress).toBeCloseTo(0.1);
    session.setPace({ fallTime: 2, shotTime: 1 });
    session.tick(100);
    expect(session.state.progress).toBeCloseTo(0.15);
  });

  it('changes the time between shots', () => {
    const rules = { baseFallMs: 5000, minFallMs: 5000, fireIntervalMs: 200, hitsToSelect: { new: 99, mistake: 99, learning: 99, strong: 99 } };
    const count = (shotTime: number): number => {
      const session = start(rules);
      session.setPace({ fallTime: 1, shotTime });
      session.setTrigger(true);
      return shots(session, 2000);
    };
    expect(count(1)).toBe(11);
    expect(count(2)).toBe(6);
  });

  it('does not fire faster for tapping quickly', () => {
    const rules = { baseFallMs: 5000, minFallMs: 5000, fireIntervalMs: 400, triggerDelayMs: 0, hitsToSelect: { new: 99, mistake: 99, learning: 99, strong: 99 } };
    const session = start(rules);
    let count = 0;
    for (let i = 0; i < 40; i++) {
      session.setTrigger(true);
      count += shots(session, 30);
      session.setTrigger(false);
      count += shots(session, 20);
    }
    expect(count).toBeLessThanOrEqual(6);
    expect(count).toBeGreaterThanOrEqual(4);
  });
});
