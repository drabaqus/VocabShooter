import { el } from './dom';

const files = import.meta.glob<string>('./paper/things/*.webp', { query: '?url', import: 'default', eager: true });

/** The paper picture of anything with an id: a decoration, a helper, a learning goal or a badge. */
export function thingArt(id: string, icon: string): HTMLElement {
  const file = files[`./paper/things/${id}.webp`];
  // Something new works before it has a picture.
  const node = el('span', file === undefined ? icon : '', file === undefined ? 'thing missing' : 'thing');
  node.setAttribute('aria-hidden', 'true');
  if (file !== undefined) node.style.backgroundImage = `url("${file}")`;
  return node;
}

/** The picture of a badge on its medal. */
export function medalArt(id: string, icon: string): HTMLElement {
  const medal = el('span', '', 'medal');
  medal.append(thingArt(id, icon));
  return medal;
}
