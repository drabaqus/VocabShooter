import { pickChoices } from './choices';
import type { QuestionKind } from './QuestionKind';

/** The meaning is shown, the player shoots the taught word. Harder, so only for words seen before. */
export const reverseKind: QuestionKind = {
  id: 'reverse',
  suits: (status) => status !== 'new',

  build(ctx, pool, answer) {
    // Two concepts can share one spelling, as "watch" does; both would look right.
    const others = pool.filter((item) => item.id === answer.id || item.target.text !== answer.target.text);
    const choices = pickChoices(ctx, others, answer);
    return choices && {
      prompt: answer.translations[ctx.nativeLanguage] ?? '',
      options: choices.items.map((item) => item.target.text),
      optionPrompts: choices.items.map((item) => item.translations[ctx.nativeLanguage] ?? ''),
      correctLane: choices.correctLane,
    };
  },
};
