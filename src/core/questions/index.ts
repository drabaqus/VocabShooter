import type { ModeContext } from '../modes/GameMode';
import { randomInt } from '../rng';
import type { Question, WordItem } from '../types';
import { listenKind } from './listen';
import { meaningKind } from './meaning';
import type { QuestionContent, QuestionKind } from './QuestionKind';
import { reverseKind } from './reverse';
import { spellingKind } from './spelling';

export type { QuestionKind } from './QuestionKind';

/** Registry of id → way to ask. Add one by adding a file and one entry here. */
export const questionKinds: ReadonlyMap<string, QuestionKind> = new Map(
  [meaningKind, reverseKind, listenKind, spellingKind].map((kind) => [kind.id, kind]),
);

/**
 * Asks for a word in one of the ways that suit it, never the same way twice in a row when there
 * is a choice. Null when the pool cannot fill every lane.
 */
export function buildQuestion(ctx: ModeContext, pool: readonly WordItem[], answer: WordItem): Question | null {
  const status = ctx.learning?.status(answer.id) ?? 'new';
  const kinds = ctx.variety === undefined ? [] : [...questionKinds.values()].filter((kind) => kind.suits(status) && kind.id !== ctx.lastKind);
  while (kinds.length > 0) {
    const [kind] = kinds.splice(randomInt(ctx.rng, kinds.length), 1);
    const content = kind?.build(ctx, pool, answer) ?? null;
    if (kind !== undefined && content !== null) return finish(ctx, answer, status, kind.id, content);
  }
  const plain = meaningKind.build(ctx, pool, answer);
  return plain && finish(ctx, answer, status, meaningKind.id, plain);
}

function finish(ctx: ModeContext, answer: WordItem, status: keyof ModeContext['rules']['hitsToSelect'], kind: string, content: QuestionContent): Question {
  return { ...content, kind, itemId: answer.id, hitsNeeded: ctx.rules.hitsToSelect[status] };
}
