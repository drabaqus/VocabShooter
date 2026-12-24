import { pickChoices } from './choices';
import type { QuestionKind } from './QuestionKind';

/** The taught word is shown, the player shoots its meaning. */
export const meaningKind: QuestionKind = {
  id: 'meaning',
  suits: () => true,

  build(ctx, pool, answer) {
    const choices = pickChoices(ctx, pool, answer);
    return choices && {
      prompt: answer.target.text,
      options: choices.items.map((item) => item.translations[ctx.nativeLanguage] ?? ''),
      optionPrompts: choices.items.map((item) => item.target.text),
      correctLane: choices.correctLane,
    };
  },
};
