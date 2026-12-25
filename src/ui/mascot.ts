import type { SoundId } from '../config/sounds';
import type { UiText } from '../core/text';
import { button, el } from './dom';
import { write } from './icons';
import { spout } from './motion';

const files = import.meta.glob<string>('./paper/elephant/*.webp', { query: '?url', import: 'default', eager: true });
/** From back to front. The names are files, and classes in mascot.css. All pictures have the same size, so they fit. */
const PARTS = ['tail', 'body', 'leg', 'ear', 'eye-closed'];

const LAUGH_MS = 2100;
/** First the elephant breathes in. */
const SPRAY_DELAY_MS = 380;
/** The end of the trunk, in shares of the picture. */
const NOZZLE = { x: 0.9, y: 0.18 };
/** Texts `mascot.tap.<n>`, said one after the other. */
const JOKES = 5;
let nextJoke = 0;

export interface Elephant {
  readonly text: UiText;
  play(sound: SoundId): void;
}

function part(name: string): HTMLImageElement {
  const image = new Image();
  image.src = files[`./paper/elephant/${name}.webp`] ?? '';
  image.alt = '';
  image.draggable = false;
  image.className = name;
  return image;
}

/** The elephant itself. It blinks and breathes by CSS, and laughs and sprays water when tapped. */
export function elephant({ text, play }: Elephant, say: (words: string) => void): HTMLButtonElement {
  let laughing = 0;
  let spraying = 0;
  // The water belongs to the trunk, so it always leaves its end, however the trunk moves.
  const trunk = el('span', '', 'trunk');
  trunk.append(part('flower'), part('nose'));
  const node = button('', 'mascot-art', () => {
    play('trumpet');
    say(text.t(`mascot.tap.${(nextJoke % JOKES) + 1}`));
    nextJoke += 1;
    node.classList.add('laughing');
    window.clearTimeout(laughing);
    window.clearTimeout(spraying);
    laughing = window.setTimeout(() => node.classList.remove('laughing'), LAUGH_MS);
    spraying = window.setTimeout(() => spout(trunk, NOZZLE.x, NOZZLE.y), SPRAY_DELAY_MS);
  });
  node.setAttribute('aria-label', text.t('mascot.name'));
  const whole = el('span', '', 'elephant');
  whole.append(...PARTS.map(part), trunk);
  node.append(whole);
  return node;
}

/** The elephant and what it says; screens only choose the words. */
export function mascot(owner: Elephant, words: string): HTMLElement {
  const node = el('div', '', 'mascot');
  const bubble = el('p', words, 'bubble');
  bubble.setAttribute('aria-live', 'polite');
  node.append(bubble, elephant(owner, (joke) => {
    write(bubble, joke);
  }));
  return node;
}
