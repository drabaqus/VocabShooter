import type { SoundId } from '../config/sounds';
import type { UiText } from '../core/text';
import { button, el } from './dom';
import { write } from './icons';
import { spout } from './motion';

const files = import.meta.glob<string>('./paper/elephant/*.webp', { query: '?url', import: 'default', eager: true });
/** From back to front; all but the body move with the head. The names are files, and classes in mascot.css. */
const HEAD_PARTS = ['ear-left', 'ear-right', 'head', 'head-laughing', 'beret'];

const LAUGH_MS = 2300;
/** The water waits until the trunk is up. */
const SPRAY_DELAY_MS = 520;
/** The open end of the raised trunk, in shares of its picture. */
const NOZZLE = { x: 0.14, y: 0.17 };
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
  // A strip of pictures that bend. The water belongs to it, so it always leaves the trunk's end.
  const trunk = el('span', '', 'trunk');
  trunk.style.backgroundImage = `url("${files['./paper/elephant/trunk.webp'] ?? ''}")`;
  const node = button('', 'mascot-art', () => {
    play('trumpet');
    say(text.t(`mascot.tap.${(nextJoke % JOKES) + 1}`));
    nextJoke += 1;
    node.classList.add('laughing');
    window.clearTimeout(laughing);
    window.clearTimeout(spraying);
    laughing = window.setTimeout(() => node.classList.remove('laughing'), LAUGH_MS);
    spraying = window.setTimeout(() => spout(trunk, NOZZLE.x, NOZZLE.y, node.clientWidth), SPRAY_DELAY_MS);
  });
  node.setAttribute('aria-label', text.t('mascot.name'));
  const head = el('span', '', 'elephant-head');
  head.append(...HEAD_PARTS.map(part), trunk);
  node.append(part('body'), head);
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
