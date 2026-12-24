import { describe, expect, it } from 'vitest';
import { addCorrectAnswer, correctToday, currentStreak, dayNumber, NO_PROGRESS, shieldsInUse, type DailyProgress } from '../../../src/core/learning/daily';
import { LEARNING } from '../../learningRules';

const play = (p: DailyProgress, day: number, answers: number): DailyProgress => {
  let out = p;
  for (let i = 0; i < answers; i++) out = addCorrectAnswer(out, day, LEARNING);
  return out;
};

describe('daily progress', () => {
  it('counts one streak day per day the goal is reached', () => {
    let p = play(NO_PROGRESS, 100, 1);
    expect(currentStreak(p, 100)).toBe(0);
    p = play(p, 100, 5);
    expect(currentStreak(p, 100)).toBe(1);
    p = play(p, 101, 2);
    expect(currentStreak(p, 101)).toBe(2);
    expect(correctToday(p, 101)).toBe(2);
    expect(correctToday(p, 102)).toBe(0);
  });

  it('keeps the streak until a whole day is missed, then starts over', () => {
    const p = play(NO_PROGRESS, 100, 2);
    expect(currentStreak(p, 101)).toBe(1);
    expect(currentStreak(p, 102)).toBe(0);
    expect(currentStreak(play(p, 102, 2), 102)).toBe(1);
  });

  it('spends a shield on a missed day and keeps the streak', () => {
    const p = play({ ...NO_PROGRESS, shields: 1 }, 100, 2);
    expect([currentStreak(p, 101), shieldsInUse(p, 101)]).toEqual([1, 0]);
    expect([currentStreak(p, 102), shieldsInUse(p, 102)]).toEqual([1, 1]);
    expect(play(p, 102, 2)).toMatchObject({ streak: 2, shields: 0 });
  });

  it('keeps the shields when they cannot save the streak', () => {
    const p = play({ ...NO_PROGRESS, shields: 1 }, 100, 2);
    expect([currentStreak(p, 103), shieldsInUse(p, 103)]).toEqual([0, 0]);
    expect(play(p, 103, 2)).toMatchObject({ streak: 1, shields: 1 });
  });

  it('earns a shield every few days, up to the limit', () => {
    let p = NO_PROGRESS;
    const shields = Array.from({ length: 15 }, (_, i) => (p = play(p, 100 + i, 3)).shields);
    expect([shields[3], shields[4], shields[9], shields[14]]).toEqual([0, 1, 2, 2]);
  });

  it('changes day at local midnight', () => {
    const utc2230 = Date.UTC(2026, 11, 24, 22, 30);
    // Helsinki winter time is UTC+2, so it is already the 25th there.
    expect(dayNumber(utc2230, -120)).toBe(dayNumber(utc2230, 0) + 1);
  });
});
