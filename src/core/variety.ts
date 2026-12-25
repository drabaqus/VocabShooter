/** Tunable numbers and content that keep rounds from feeling the same; values live in src/config. */
export interface VarietyRules {
  /** Right answers in a row that earn a power-up. */
  readonly streakForPower: number;
  /** Power-ups that can be earned, see core/powerups. */
  readonly powerUpIds: readonly string[];
  /** Points of the one golden question of a round are multiplied by this. */
  readonly goldenFactor: number;
  /** The golden question is one of the first ones, up to this many. */
  readonly goldenWithin: number;
  /** Names its picture and texts. */
  readonly bossId: string;
  /** Right answers that defeat the boss, which also ends the round. */
  readonly bossHealth: number;
  /** Whether it is there for the whole round instead of the last questions, as many as its health. */
  readonly bossFromStart: boolean;
  /** Right answers in a row that break its shield before it loses health; 0 for none. */
  readonly bossShield: number;
  /** The boss makes options fade: when, as positions in the fall (0..1), and how much is left. */
  readonly fade: { readonly from: number; readonly to: number; readonly least: number } | null;
  readonly bossPoints: number;
  /** Shorter rounds have no boss. */
  readonly minWordsForBoss: number;
  /** Plants to defend: every mistake costs one, but never ends the round. 0 in other games. */
  readonly plants: number;
  /** Mistakes per round that cost no plant. */
  readonly guards: number;
  /** Mistakes per round after which the next question has one wrong option less. */
  readonly hints: number;
  /** Right answers that already count towards the first power-up when the round starts. */
  readonly startCharge: number;
  /** Right answers that take two from the boss's health instead of one. */
  readonly strongHits: number;
  /** Share of the questions whose options trade places while falling (0..1). */
  readonly swapShare: number;
  /** When they do so, as positions in the fall (0..1), in order and not overlapping. */
  readonly swapStarts: readonly number[];
  readonly swapLength: number;
  /** How long before it the options show that they will. */
  readonly swapWarning: number;
  /** Index of the first question that may do so. */
  readonly firstSwapQuestion: number;
  /** Letters that are plausible instead of each other; one string per group. */
  readonly letterGroups: readonly string[];
  /** Words with more than one accepted spelling: a "wrong" letter could be right. */
  readonly twoSpellings: ReadonlySet<string>;
  /** Words that sound like another word, so hearing them is not enough. */
  readonly soundAlike: ReadonlySet<string>;
  /** Shown instead of a word that is only heard. */
  readonly listenPrompt: string;
  /** Whether the device can say words right now. */
  canListen(): boolean;
}
