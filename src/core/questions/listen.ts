import { meaningKind } from './meaning';
import type { QuestionKind } from './QuestionKind';

/** The taught word is only heard, the player shoots its meaning. */
export const listenKind: QuestionKind = {
  id: 'listen',
  suits: (status) => status !== 'new',

  build(ctx, pool, answer) {
    if (!(ctx.variety?.canListen() ?? false) || ctx.variety?.soundAlike.has(answer.target.text)) return null;
    const plain = meaningKind.build(ctx, pool, answer);
    return plain && { ...plain, prompt: ctx.variety?.listenPrompt ?? '', solution: answer.target.text, isSpoken: true };
  },
};
