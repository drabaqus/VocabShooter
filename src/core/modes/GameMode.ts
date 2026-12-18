import type { GameRules, LanguageCode, Question, WordItem } from '../types';
import type { Rng } from '../rng';

export interface ModeContext {
  readonly items: readonly WordItem[];
  readonly nativeLanguage: LanguageCode;
  readonly rules: GameRules;
  readonly rng: Rng;
}

/**
 * A game mode decides what is asked and how it is paced and scored.
 * New modes are new files registered in ./index.ts; the UI never switches on mode id.
 */
export interface GameMode {
  readonly id: string;
  /** Next question, or null when the pool cannot fill every lane. */
  nextQuestion(ctx: ModeContext, recentItemIds: readonly string[]): Question | null;
  /** How long the n-th question (0-based) takes to fall to the bottom. */
  fallDurationMs(questionIndex: number, rules: GameRules): number;
  /** Points for a correct answer; streak counts this answer (1 = first in a row). */
  pointsForCorrect(streak: number, rules: GameRules): number;
}
