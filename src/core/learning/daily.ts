import { DAY_MS } from './memory';

/** Daily goal and streak. Days are local calendar day numbers, see dayNumber(). */
export interface DailyProgress {
  readonly day: number;
  readonly correct: number;
  readonly streak: number;
  /** Last day the goal was reached. */
  readonly goalDay: number;
}

export const NO_PROGRESS: DailyProgress = { day: 0, correct: 0, streak: 0, goalDay: 0 };

/** Local calendar day as a plain number; offset is Date.getTimezoneOffset() (UTC minus local). */
export function dayNumber(epochMs: number, timezoneOffsetMinutes: number): number {
  return Math.floor((epochMs - timezoneOffsetMinutes * 60_000) / DAY_MS);
}

export function correctToday(progress: DailyProgress, today: number): number {
  return progress.day === today ? progress.correct : 0;
}

/** The streak stays alive through today until the day ends without reaching the goal. */
export function currentStreak(progress: DailyProgress, today: number): number {
  return progress.goalDay >= today - 1 ? progress.streak : 0;
}

export function addCorrectAnswer(progress: DailyProgress, today: number, goal: number): DailyProgress {
  const correct = correctToday(progress, today) + 1;
  const reachedNow = correct >= goal && progress.goalDay < today;
  if (!reachedNow) return { ...progress, day: today, correct };
  return { day: today, correct, streak: currentStreak(progress, today) + 1, goalDay: today };
}
