import type { VarietyRules } from '../core/variety';
import type { LettersRules } from '../core/letters';
import type { PairsRules } from '../core/pairs';
import type { GameRules } from '../core/types';
import { GAME_RULES } from './game';

/** What every game in the practice tab has. Texts are `game.<id>` and `game.<id>.about`. */
interface GameCard {
  readonly icon: string;
  /** Words the player must have met before; these games never teach new ones. */
  readonly minWords: number;
}

/** A shooting game. It only differs in its words, rules and twists. */
export interface PracticeGame extends GameCard {
  /** Asks only this many of the player's hardest words; every known word when missing. */
  readonly hardestWords?: number;
  readonly rules: Partial<GameRules>;
  readonly variety: Partial<VarietyRules>;
}

/** Order is the order in the practice tab. */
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

/** Games played with cards instead of the cannon; they come after the shooting games. */
export const CARD_GAMES = {
  pairs: {
    icon: '🃏',
    minWords: 10,
    rules: { boards: 4, pairsPerBoard: 5, points: 10, streakPoints: 2, maxStreak: 5 },
  },
  letters: {
    icon: '🔤',
    minWords: 10,
    rules: { words: 8, minLetters: 3, maxLetters: 12, allowedSlips: 1, slipsBeforeHint: 2, points: 20, streakPoints: 4, maxStreak: 5 },
  },
} as const satisfies Record<string, GameCard & { readonly rules: PairsRules | LettersRules }>;

export const CARD_TIMES = { mistakeMs: 600, boardDoneMs: 700, wordDoneMs: 1400 } as const;

export type ShootingGameId = keyof typeof PRACTICE_GAMES;
export type CardGameId = keyof typeof CARD_GAMES;
export type PracticeGameId = ShootingGameId | CardGameId;

const ALL_GAMES: Readonly<Record<PracticeGameId, GameCard>> = { ...PRACTICE_GAMES, ...CARD_GAMES };
export const PRACTICE_GAME_LIST = (Object.keys(ALL_GAMES) as PracticeGameId[]).map((id) => ({ id, icon: ALL_GAMES[id].icon, minWords: ALL_GAMES[id].minWords }));
export const isCardGame = (id: PracticeGameId): id is CardGameId => id in CARD_GAMES;
