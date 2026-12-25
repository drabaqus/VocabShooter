import type { DailyProgress } from '../core/learning/daily';
import { NO_PROGRESS } from '../core/learning/daily';
import { DAY_MS, type LearningRules, type WordRecord } from '../core/learning/memory';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const hasNumbers = (v: unknown, keys: readonly string[]): boolean => isRecord(v) && keys.every((k) => Number.isFinite(v[k]));

type SavedRecord = Omit<WordRecord, 'correct' | 'lastCorrect'> & Partial<Pick<WordRecord, 'correct' | 'lastCorrect'>>;
const isSavedRecord = (v: unknown): v is SavedRecord =>
  hasNumbers(v, ['firstSeen', 'lastSeen', 'dueAt', 'stabilityDays', 'lapses']);

/** Records saved before answers were counted get the least their other numbers prove. */
function upgrade(saved: SavedRecord, rules: LearningRules): WordRecord {
  return {
    ...saved,
    correct: Number.isFinite(saved.correct) ? (saved.correct ?? 0) : Number(saved.stabilityDays > 0),
    lastCorrect: typeof saved.lastCorrect === 'boolean' ? saved.lastCorrect : saved.dueAt - saved.lastSeen > (rules.firstStabilityDays * DAY_MS) / 2,
  };
}

/** Damaged entries are dropped, so bad saved data can never stop the game. */
export function readWords(saved: unknown, rules: LearningRules): Record<string, WordRecord> {
  return Object.fromEntries(Object.entries(isRecord(saved) ? saved : {}).flatMap(([id, record]) =>
    isSavedRecord(record) ? [[id, upgrade(record, rules)] as const] : []));
}

type SavedDaily = Omit<DailyProgress, 'shields'> & { readonly shields?: number | undefined };
const isDaily = (v: unknown): v is SavedDaily => hasNumbers(v, ['day', 'correct', 'streak', 'goalDay']);

/** Progress saved before shields existed gets the first one too. */
export function readDaily(saved: unknown, rules: LearningRules): DailyProgress {
  const daily: SavedDaily = isDaily(saved) ? saved : { ...NO_PROGRESS, shields: undefined };
  const shields = hasNumbers(daily, ['shields']) ? (daily.shields ?? 0) : rules.firstShields;
  return { ...daily, shields: Math.min(rules.maxShields, Math.max(0, shields)) };
}
