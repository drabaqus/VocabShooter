import { ICONS } from '../config/icons';

const files = import.meta.glob<string>('./paper/icons/*.webp', { query: '?url', import: 'default', eager: true });

/** Longest first, because some emoji start with another one. */
const EMOJI = new RegExp(`(${Object.keys(ICONS).sort((a, b) => b.length - a.length).join('|')})`, 'u');

function icon(emoji: string, name: string): HTMLImageElement {
  const image = new Image();
  image.className = 'icon';
  image.alt = emoji;
  image.draggable = false;
  image.src = files[`./paper/icons/${name}.webp`] ?? '';
  return image;
}

/** Replaces what a node says; an emoji that has a paper picture is shown as that picture. */
export function write(node: HTMLElement, content: string): void {
  // The capturing group keeps the emoji as parts of their own.
  const parts = content.split(EMOJI).filter((part) => part !== '');
  node.replaceChildren(...parts.map((part) => {
    const name = ICONS[part];
    return name === undefined ? part : icon(part, name);
  }));
}
