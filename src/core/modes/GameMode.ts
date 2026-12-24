import type { GameRules, LanguageCode, Question, WordItem } from '../types';
import type { LearningView } from '../learning/memory';
import type { VarietyRules } from '../variety';
import type { Rng } from '../rng';

export interface ModeContext {
  readonly items: readonly WordItem[];
  readonly nativeLanguage: LanguageCode;
  readonly rules: GameRules;
  readonly rng: Rng;
  /** The player's word memory; modes that do not use it work without. */
  readonly learning?: LearningView;
  /** What makes a round less monotonous; without it every question is the plain one. */
  readonly variety?: VarietyRules;
  /** Id of the way the previous question was asked. */
  readonly lastKind?: string;
  /** Ids of the only words to ask; the others just serve as wrong options. */
  readonly askOnly?: ReadonlySet<string>;
  /** Words of the player's goal and the share of new words to take from them (0..1). */
  readonly focus?: { readonly itemIds: ReadonlySet<string>; readonly share: number };
}

/**
 * A game mode decides what is asked and how it is paced and scored.
 * New modes are new files registered in ./index.ts; the UI never switches on mode id.
 */
export interface GameMode {
  readonly id: string;
  /** Next question, or null when the pool cannot fill every lane. Asked ids are those of this round, in order. */
  nextQuestion(ctx: ModeContext, askedItemIds: readonly string[]): Question | null;
  /** How long the n-th question (0-based) takes to fall to the bottom. */
  fallDurationMs(questionIndex: number, rules: GameRules): number;
  /** Points for a correct answer; streak counts this answer (1 = first in a row). */
  pointsForCorrect(streak: number, rules: GameRules): number;
}
