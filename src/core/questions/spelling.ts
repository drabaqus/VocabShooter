import { randomInt, shuffle } from '../rng';
import type { QuestionKind } from './QuestionKind';

const GAP = '_';
const MIN_LETTERS = 4;

/** One letter of the taught word is missing; the meaning is shown and the player shoots the letter. */
export const spellingKind: QuestionKind = {
  id: 'spelling',
  suits: (status) => status === 'learning' || status === 'strong',

  build(ctx, _pool, answer) {
    const { variety, rules, rng, nativeLanguage } = ctx;
    const { text } = answer.target;
    const letters = [...text];
    if (variety === undefined || letters.length < MIN_LETTERS || text.includes(' ') || variety.twoSpellings.has(text)) return null;

    // The first letter stays, so the word can still be recognised.
    const gaps = letters.flatMap((letter, index) => {
      const group = variety.letterGroups.find((g) => g.includes(letter));
      return index > 0 && group !== undefined && group.length >= rules.laneCount ? [{ index, letter, group }] : [];
    });
    const gap = gaps[randomInt(rng, gaps.length)];
    if (gap === undefined) return null;
    const options = shuffle(rng, [...gap.group].filter((letter) => letter !== gap.letter)).slice(0, rules.laneCount - 1);
    const correctLane = randomInt(rng, rules.laneCount);
    options.splice(correctLane, 0, gap.letter);
    return {
      prompt: letters.map((letter, index) => (index === gap.index ? GAP : letter)).join(' '),
      caption: answer.translations[nativeLanguage] ?? '',
      options,
      optionPrompts: options.map(() => ''),
      correctLane,
      solution: text,
    };
  },
};
