import { describe, expect, it } from 'vitest';
import { GameSession } from '../../src/core/session';
import { classicMode } from '../../src/core/modes/classic';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, RULES } from '../helpers';

function newSession(items = ITEMS) {
  return new GameSession(classicMode, { items, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(9) });
}

function runFor(session: GameSession, ms: number) {
  const events = [];
  for (let t = 0; t < ms; t += 50) events.push(...session.tick(50));
  return events;
}

describe('GameSession', () => {
  it('starts with a falling question', () => {
    const s = newSession();
    const events = s.start();
    expect(events[0]?.type).toBe('question');
    expect(s.state.phase).toBe('falling');
    expect(s.state.lives).toBe(3);
    expect(s.start()).toEqual([]);
  });

  it('scores a correct shot, then asks the next question after feedback', () => {
    const s = newSession();
    s.start();
    const lane = s.state.question!.correctLane;
    expect(s.shoot(lane)).toEqual([{ type: 'correct', lane, points: 10 }]);
    expect(s.state.score).toBe(10);
    expect(s.state.phase).toBe('feedback');
    expect(s.shoot(lane)).toEqual([]);
    const events = runFor(s, RULES.feedbackMs);
    expect(events.map((e) => e.type)).toEqual(['question']);
    expect(s.state.questionIndex).toBe(1);
  });

  it('costs a life and resets the streak on a wrong shot', () => {
    const s = newSession();
    s.start();
    const correct = s.state.question!.correctLane;
    const wrong = (correct + 1) % RULES.laneCount;
    expect(s.shoot(wrong)).toEqual([{ type: 'wrong', lane: wrong, correctLane: correct }]);
    expect(s.state.lives).toBe(2);
    expect(s.state.streak).toBe(0);
  });

  it('ignores invalid lanes', () => {
    const s = newSession();
    s.start();
    expect(s.shoot(-1)).toEqual([]);
    expect(s.shoot(3)).toEqual([]);
    expect(s.shoot(0.5)).toEqual([]);
  });

  it('counts a miss when options reach the bottom', () => {
    const s = newSession();
    s.start();
    const events = runFor(s, RULES.baseFallMs + 50);
    expect(events.some((e) => e.type === 'missed')).toBe(true);
    expect(s.state.lives).toBe(2);
  });

  it('caps a long frame so a question cannot be skipped', () => {
    const s = newSession();
    s.start();
    s.tick(60_000);
    expect(s.state.progress).toBeCloseTo(RULES.maxTickMs / RULES.baseFallMs);
  });

  it('ends after the last life', () => {
    const s = newSession();
    s.start();
    const all = runFor(s, 10_000);
    const over = all.find((e) => e.type === 'gameOver');
    expect(over).toEqual({ type: 'gameOver', score: 0, answered: 3 });
    expect(s.state.phase).toBe('over');
    expect(s.tick(1000)).toEqual([]);
  });

  it('ends at once when content cannot fill the lanes', () => {
    const s = newSession(ITEMS.slice(0, 2));
    expect(s.start()[0]?.type).toBe('gameOver');
  });
});
