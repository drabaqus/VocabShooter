import type { SoundId } from '../config/sounds';
import type { UiText } from '../core/text';
import { button, el } from './dom';
import picture from './mascot.svg?raw';
import { splash } from './motion';

const LAUGH_MS = 1500;
/** Texts `mascot.tap.<n>`, said one after the other. */
const JOKES = 5;
let nextJoke = 0;

export interface Elephant {
  readonly text: UiText;
  play(sound: SoundId): void;
}

/** The elephant itself. It blinks and breathes by CSS, and laughs and sprays water when tapped. */
export function elephant({ text, play }: Elephant, say: (words: string) => void): HTMLButtonElement {
  let timer = 0;
  const node = button('', 'mascot-art', () => {
    play('trumpet');
    say(text.t(`mascot.tap.${(nextJoke % JOKES) + 1}`));
    nextJoke += 1;
    node.classList.add('laughing');
    window.clearTimeout(timer);
    timer = window.setTimeout(() => node.classList.remove('laughing'), LAUGH_MS);
    splash(node, 0.18, 0.5);
  });
  node.setAttribute('aria-label', text.t('mascot.name'));
  // Part of the build, never content; inline, so that its parts can move.
  node.append(new DOMParser().parseFromString(picture, 'image/svg+xml').documentElement);
  return node;
}

/** The elephant and what it says; screens only choose the words. */
export function mascot(owner: Elephant, words: string): HTMLElement {
  const node = el('div', '', 'mascot');
  const bubble = el('p', words, 'bubble');
  bubble.setAttribute('aria-live', 'polite');
  node.append(bubble, elephant(owner, (joke) => {
    bubble.textContent = joke;
  }));
  return node;
}
