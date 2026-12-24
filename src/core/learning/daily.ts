import { DAY_MS, type LearningRules } from './memory';

/** Daily goal and streak. Days are local calendar day numbers, see dayNumber(). */
export interface DailyProgress {
  readonly day: number;
  readonly correct: number;
  readonly streak: number;
  /** Last day the goal was reached. */
  readonly goalDay: number;
  /** Each one saves the streak from one missed day. */
  readonly shields: number;
}

export const NO_PROGRESS: DailyProgress = { day: 0, correct: 0, streak: 0, goalDay: 0, shields: 0 };

/** Local calendar day as a plain number; offset is Date.getTimezoneOffset() (UTC minus local). */
export function dayNumber(epochMs: number, timezoneOffsetMinutes: number): number {
  return Math.floor((epochMs - timezoneOffsetMinutes * 60_000) / DAY_MS);
}

export function correctToday(progress: DailyProgress, today: number): number {
  return progress.day === today ? progress.correct : 0;
}

/** Whole days since the goal was last reached, not counting today. */
function missedDays(progress: DailyProgress, today: number): number {
  return Math.max(0, today - 1 - progress.goalDay);
}

/** Shields being spent right now to keep the streak alive; 0 when it is safe or lost. */
export function shieldsInUse(progress: DailyProgress, today: number): number {
  const missed = missedDays(progress, today);
  return progress.streak > 0 && missed <= progress.shields ? missed : 0;
}

/** The streak stays alive until more days are missed than there are shields. */
export function currentStreak(progress: DailyProgress, today: number): number {
  return missedDays(progress, today) <= progress.shields ? progress.streak : 0;
}

export function addCorrectAnswer(
  progress: DailyProgress,
  today: number,
  rules: Pick<LearningRules, 'dailyGoal' | 'daysPerShield' | 'maxShields'>,
): DailyProgress {
  const correct = correctToday(progress, today) + 1;
  const reachedNow = correct >= rules.dailyGoal && progress.goalDay < today;
  if (!reachedNow) return { ...progress, day: today, correct };
  const streak = currentStreak(progress, today) + 1;
  const left = progress.shields - shieldsInUse(progress, today);
  const earned = streak % rules.daysPerShield === 0 ? 1 : 0;
  return { day: today, correct, streak, goalDay: today, shields: Math.min(rules.maxShields, left + earned) };
}
