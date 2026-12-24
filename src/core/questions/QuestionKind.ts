import type { WordStatus } from '../learning/memory';
import type { ModeContext } from '../modes/GameMode';
import type { Question, WordItem } from '../types';

/** The part of a question that depends on how it is asked. */
export type QuestionContent = Omit<Question, 'itemId' | 'hitsNeeded' | 'kind'>;

/**
 * One way to ask for a word. New kinds are new files registered in ./index.ts; the UI only
 * reads the fields of the question and never switches on the kind.
 */
export interface QuestionKind {
  readonly id: string;
  /** How well a word must be known before it is asked this way; the plain way suits every word. */
  readonly suits: (status: WordStatus | 'new') => boolean;
  /** Null when this word cannot be asked this way. */
  build(ctx: ModeContext, pool: readonly WordItem[], answer: WordItem): QuestionContent | null;
}
