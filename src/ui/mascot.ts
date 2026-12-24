import { el } from './dom';

/** The elephant and what it says. The picture is mascot.svg; screens only choose the words. */
export function mascot(words: string): HTMLElement {
  const node = el('div', '', 'mascot');
  const picture = el('div', '', 'mascot-art');
  picture.setAttribute('aria-hidden', 'true');
  node.append(el('p', words, 'bubble'), picture);
  return node;
}
