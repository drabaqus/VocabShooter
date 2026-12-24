import { addCorrectAnswer, correctToday, currentStreak, dayNumber, NO_PROGRESS, shieldsInUse, type DailyProgress } from '../core/learning/daily';
import { plantOf, type Plant } from '../core/learning/garden';
import { DAY_MS, isDue, reviewWord, wordStatus, type LearningRules, type LearningView, type WordRecord, type WordStatus } from '../core/learning/memory';
import type { StorageService } from './StorageService';

export interface Clock {
  now(): number;
  timezoneOffsetMinutes(): number;
}

export interface ProgressSummary {
  readonly streak: number;
  /** Shields still free, after those protecting the streak right now. */
  readonly shields: number;
  readonly shieldsInUse: number;
  readonly correctToday: number;
  readonly dailyGoal: number;
  readonly strong: number;
  readonly learning: number;
  readonly mistakes: number;
  readonly due: number;
  readonly total: number;
}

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

type SavedDaily = Omit<DailyProgress, 'shields'> & { readonly shields?: number | undefined };
const isDaily = (v: unknown): v is SavedDaily => hasNumbers(v, ['day', 'correct', 'streak', 'goalDay']);

/**
 * Keeps the player's word memory and daily progress, and saves them through StorageService.
 * All rules live in core/learning; syncing to a server later only needs another StorageService.
 */
export class ProgressService implements LearningView {
  private words = new Map<string, WordRecord>();
  private daily: DailyProgress;

  constructor(
    private readonly storage: StorageService,
    private readonly clock: Clock,
    private rules: LearningRules,
    private readonly keys: { readonly words: string; readonly daily: string },
  ) {
    this.daily = this.withShields({ ...NO_PROGRESS, shields: undefined });
  }

  /** Damaged entries are dropped, so bad saved data can never stop the game. */
  async load(): Promise<void> {
    const words = await this.storage.load<unknown>(this.keys.words);
    const daily = await this.storage.load<unknown>(this.keys.daily);
    this.words = new Map(
      Object.entries(isRecord(words) ? words : {}).flatMap(([id, saved]) =>
        isSavedRecord(saved) ? [[id, upgrade(saved, this.rules)] as const] : []),
    );
    this.daily = this.withShields(isDaily(daily) ? daily : { ...NO_PROGRESS, shields: undefined });
  }

  /** Saved after every answer, so closing the tab mid-game loses nothing. */
  async recordAnswer(itemId: string, correct: boolean, isTest = false): Promise<void> {
    const previous = this.words.get(itemId);
    const next = reviewWord(previous, correct, this.now(), this.rules);
    this.words.set(itemId, isTest && previous === undefined ? { ...next, fromTest: true } : next);
    if (correct) this.daily = addCorrectAnswer(this.daily, this.today(), this.rules);
    await Promise.all([
      this.storage.save(this.keys.words, Object.fromEntries(this.words)),
      this.storage.save(this.keys.daily, this.daily),
    ]);
  }

  /** How the word looks in the garden; undefined for a word never answered. */
  plant(itemId: string): Plant | undefined {
    const record = this.words.get(itemId);
    return record && plantOf(record, this.now(), this.rules);
  }

  summary(itemIds: readonly string[]): ProgressSummary {
    const records = itemIds.map((id) => this.words.get(id)).filter((r) => r !== undefined);
    const count = (status: WordStatus) => records.filter((r) => wordStatus(r, this.rules) === status).length;
    const inUse = shieldsInUse(this.daily, this.today());
    return {
      streak: currentStreak(this.daily, this.today()),
      shields: this.daily.shields - inUse,
      shieldsInUse: inUse,
      correctToday: correctToday(this.daily, this.today()),
      dailyGoal: this.rules.dailyGoal,
      strong: count('strong'),
      learning: count('learning'),
      mistakes: count('mistake'),
      due: records.filter((r) => isDue(r, this.now())).length,
      total: itemIds.length,
    };
  }

  now(): number {
    return this.clock.now();
  }

  record(itemId: string): WordRecord | undefined {
    return this.words.get(itemId);
  }

  /** The player's own pace; the rest of the learning rules stay the same. */
  setDailyPlan(plan: Pick<LearningRules, 'dailyGoal' | 'newWordsPerDay'>): void {
    this.rules = { ...this.rules, ...plan };
  }

  hasAnswers(): boolean {
    return this.words.size > 0;
  }

  /** Undefined for a word the player has never answered. */
  status(itemId: string): WordStatus | undefined {
    const record = this.words.get(itemId);
    return record && wordStatus(record, this.rules);
  }

  /** Each daily goal reached opens another portion, so playing on does not mean the same words again. */
  newWordsLeft(): number {
    const today = this.today();
    let introduced = 0;
    for (const record of this.words.values()) if (!record.fromTest && this.dayOf(record.firstSeen) === today) introduced += 1;
    const portions = 1 + Math.floor(correctToday(this.daily, today) / this.rules.dailyGoal);
    return Math.max(0, this.rules.newWordsPerDay * portions - introduced);
  }

  /** Progress saved before shields existed gets the first one too. */
  private withShields(saved: SavedDaily): DailyProgress {
    const shields = hasNumbers(saved, ['shields']) ? (saved.shields ?? 0) : this.rules.firstShields;
    return { ...saved, shields: Math.min(this.rules.maxShields, Math.max(0, shields)) };
  }

  today(): number {
    return this.dayOf(this.now());
  }

  private dayOf(epochMs: number): number {
    return dayNumber(epochMs, this.clock.timezoneOffsetMinutes());
  }
}

export const systemClock: Clock = {
  now: () => Date.now(),
  timezoneOffsetMinutes: () => new Date().getTimezoneOffset(),
};
