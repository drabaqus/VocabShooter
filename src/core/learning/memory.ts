export const DAY_MS = 86_400_000;

/** Tunable numbers of the forgetting model; values live in src/config. */
export interface LearningRules {
  /** Chance of still knowing a word at which it should be reviewed (0..1). */
  readonly targetRecall: number;
  /** Stability after the first correct answer. */
  readonly firstStabilityDays: number;
  /** Growth of stability for a review done exactly on time (1.5 → ×2.5). */
  readonly growth: number;
  /** Caps the extra growth earned by a very late but correct answer. */
  readonly maxOverdueBoost: number;
  /** Share of stability kept after forgetting. */
  readonly lapseFactor: number;
  readonly maxStabilityDays: number;
  /** A word the player says they know comes back after this long, to be sure. */
  readonly knownDays: number;
  /** A forgotten word comes back this soon, usually in the same game. */
  readonly relearnDelayMs: number;
  /** From this stability on, a word counts as strong. */
  readonly strongStabilityDays: number;
  /** From this stability on, a word has outgrown its first days. */
  readonly budStabilityDays: number;
  readonly newWordsPerDay: number;
  /** Correct answers that complete a day. */
  readonly dailyGoal: number;
  /** Streak shields a new player starts with. */
  readonly firstShields: number;
  /** Days of streak that earn one more shield. */
  readonly daysPerShield: number;
  readonly maxShields: number;
}

/** What we remember about one player's memory of one word. Times are epoch ms. */
export interface WordRecord {
  readonly firstSeen: number;
  readonly lastSeen: number;
  readonly dueAt: number;
  /** Days until the chance of recall falls to targetRecall. */
  readonly stabilityDays: number;
  /** Wrong or missed answers. */
  readonly lapses: number;
  readonly correct: number;
  readonly lastCorrect: boolean;
  /** First met in the level test, so it was not taught as a new word that day. */
  readonly fromTest?: true;
}

export type WordStatus = 'mistake' | 'learning' | 'strong';

/** Forgetting curve: chance of recall falls exponentially, slower for stable words. */
export function recallChance(record: WordRecord, now: number, rules: LearningRules): number {
  if (record.stabilityDays <= 0) return 0;
  const days = Math.max(0, now - record.lastSeen) / DAY_MS;
  return rules.targetRecall ** (days / record.stabilityDays);
}

/**
 * Updates a word after an answer. Recalling a nearly forgotten word strengthens it most,
 * so repeating a word many times in one sitting gains almost nothing.
 */
export function reviewWord(
  previous: WordRecord | undefined,
  correct: boolean,
  now: number,
  rules: LearningRules,
): WordRecord {
  const firstSeen = previous?.firstSeen ?? now;
  const lapses = previous?.lapses ?? 0;
  const correctCount = previous?.correct ?? 0;
  const origin = previous?.fromTest ? { fromTest: true as const } : {};
  if (!correct) {
    const stabilityDays = (previous?.stabilityDays ?? 0) * rules.lapseFactor;
    const dueAt = now + rules.relearnDelayMs;
    return { firstSeen, lastSeen: now, dueAt, stabilityDays, lapses: lapses + 1, correct: correctCount, lastCorrect: false, ...origin };
  }
  let stabilityDays = rules.firstStabilityDays;
  if (previous !== undefined) {
    const forgotten = (1 - recallChance(previous, now, rules)) / (1 - rules.targetRecall);
    const grown = previous.stabilityDays * (1 + rules.growth * Math.min(forgotten, rules.maxOverdueBoost));
    stabilityDays = Math.min(rules.maxStabilityDays, Math.max(rules.firstStabilityDays, grown));
  }
  const dueAt = now + stabilityDays * DAY_MS;
  return { firstSeen, lastSeen: now, dueAt, stabilityDays, lapses, correct: correctCount + 1, lastCorrect: true, ...origin };
}

/** The player says they know this word. It counts as strong, but not as an answer or as a new word of the day. */
export function knowWord(previous: WordRecord | undefined, now: number, rules: LearningRules): WordRecord {
  const stabilityDays = Math.max(previous?.stabilityDays ?? 0, rules.knownDays);
  const base = previous ?? { firstSeen: now, lapses: 0, correct: 0, fromTest: true as const };
  return { ...base, lastSeen: now, dueAt: now + stabilityDays * DAY_MS, stabilityDays, lastCorrect: true };
}

/** 1 = due right now; 2 = waited twice as long as planned. Orders reviews fairly. */
export function overdueRatio(record: WordRecord, now: number): number {
  return (now - record.lastSeen) / Math.max(1, record.dueAt - record.lastSeen);
}

export function isDue(record: WordRecord, now: number): boolean {
  return record.dueAt <= now;
}

/** A word last answered wrong is a mistake until it is answered right, however strong it was. */
export function wordStatus(record: WordRecord, rules: LearningRules): WordStatus {
  if (!record.lastCorrect) return 'mistake';
  return record.stabilityDays >= rules.strongStabilityDays ? 'strong' : 'learning';
}

/** What a game mode may ask about the player's memory. */
export interface LearningView {
  now(): number;
  record(itemId: string): WordRecord | undefined;
  /** Undefined for a word the player has never answered. */
  status(itemId: string): WordStatus | undefined;
  /** New words that may still be introduced today. */
  newWordsLeft(): number;
}
