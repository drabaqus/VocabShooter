import type { VarietyRules } from '../core/variety';
import type { GameRules } from '../core/types';
import { GAME_RULES } from './game';

/** A game of its own in the practice tab. It only differs in its words, rules and twists. */
export interface PracticeGame {
  readonly icon: string;
  /** Words the player must have met before; these games never teach new ones. */
  readonly minWords: number;
  /** Asks only this many of the player's hardest words; every known word when missing. */
  readonly hardestWords?: number;
  readonly rules: Partial<GameRules>;
  readonly variety: Partial<VarietyRules>;
}

/** Texts are `game.<id>` and `game.<id>.about`. Order is the order in the practice tab. */
export const PRACTICE_GAMES = {
  sprint: {
    icon: '⏱️',
    minWords: 20,
    rules: {
      timeLimitMs: 60_000,
      // More than anyone can answer in time.
      wordsPerRound: 200,
      baseFallMs: 7000,
      minFallMs: 4500,
      feedbackMs: 550,
      mistakeFeedbackMs: 1600,
      firstShotDelayMs: 900,
      hitsToSelect: { new: 5, mistake: 5, learning: 4, strong: 3 },
    },
    // Slow fall would not help against the clock.
    variety: { minWordsForBoss: Infinity, powerUpIds: ['triple', 'bomb'] },
  },
  battle: {
    icon: '👾',
    minWords: 10,
    hardestWords: 10,
    // Four mistakes are allowed.
    rules: { wordsPerRound: 12, baseFallMs: GAME_RULES.minFallMs + 2500 },
    variety: { bossFromStart: true, minWordsForBoss: 0, bossHealth: 8, bossPoints: 150, swapShare: 0.5 },
  },
  defence: {
    icon: '🐦‍⬛',
    minWords: 10,
    rules: { baseFallMs: GAME_RULES.minFallMs + 3000 },
    variety: { minWordsForBoss: Infinity, plants: 5, swapShare: 0.6 },
  },
} as const satisfies Record<string, PracticeGame>;

export type PracticeGameId = keyof typeof PRACTICE_GAMES;
export const PRACTICE_GAME_IDS = Object.keys(PRACTICE_GAMES) as PracticeGameId[];
