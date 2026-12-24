/** Why the player learns. A goal's words are the packs that list its topic. */
export const GOALS = [
  { id: 'everyday', icon: '🏡' },
  { id: 'work', icon: '💼' },
  { id: 'travel', icon: '✈️' },
  { id: 'migration', icon: '🌍' },
  { id: 'study', icon: '🎓' },
] as const;

export type GoalId = (typeof GOALS)[number]['id'];
export const GOAL_IDS: readonly GoalId[] = GOALS.map((goal) => goal.id);

/** Everyone gets the base packs, so this goal needs none of its own. */
export const BASE_GOAL: GoalId = 'everyday';

export const DAILY_MINUTES = [5, 10, 15] as const;
export type DailyMinutes = (typeof DAILY_MINUTES)[number];

/** Rough guesses of about ten seconds per right answer, to be tuned with real players. */
export const DAILY_PLANS: Readonly<Record<DailyMinutes, { readonly dailyGoal: number; readonly newWordsPerDay: number }>> = {
  5: { dailyGoal: 25, newWordsPerDay: 10 },
  10: { dailyGoal: 50, newWordsPerDay: 15 },
  15: { dailyGoal: 75, newWordsPerDay: 20 },
};

/** Share of new words taken from the goal's packs while any are left; the rest are base words. */
export const GOAL_WORD_SHARE = 0.6;

export const PLACEMENT = {
  wordsPerLevel: 5,
  /** Knowing this share of a level's words means it can be skipped. */
  passShare: 0.8,
} as const;
