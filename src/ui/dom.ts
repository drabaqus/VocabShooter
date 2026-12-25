import { write } from './icons';

/** Creates an element with plain text; never HTML, so content data cannot inject markup. */
export function el(tag: string, content = '', className?: string): HTMLElement {
  const node = document.createElement(tag);
  write(node, content);
  if (className !== undefined) node.className = className;
  return node;
}

export function button(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const node = document.createElement('button');
  node.type = 'button';
  write(node, label);
  node.className = className;
  node.addEventListener('click', onClick);
  return node;
}

/** The one big thing to do on a screen: a cut-out button with a picture that stands out of it, and maybe a line of detail. */
export function heroButton(label: string, icon: string, onClick: () => void, detail?: string): HTMLButtonElement {
  const node = button(label, 'primary hero', onClick);
  if (detail !== undefined) node.append(el('small', detail));
  const picture = el('span', icon, 'hero-icon');
  picture.setAttribute('aria-hidden', 'true');
  node.prepend(picture);
  return node;
}

/** Makes a whole panel open something; its text stays readable for screen readers. */
export function tappable(panel: HTMLElement, label: string, onClick: () => void): HTMLElement {
  const cover = button('', 'cover', onClick);
  cover.setAttribute('aria-label', label);
  panel.classList.add('tappable');
  panel.append(cover);
  return panel;
}

/** Runs after a pause, unless the player has left the screen that holds this element by then. */
export function whenStillShown(node: HTMLElement | undefined, delayMs: number, then: () => void): void {
  setTimeout(() => {
    if (node?.isConnected) then();
  }, delayMs);
}

export type BarPart = readonly [className: string, value: number];

export function bar(parts: readonly BarPart[], total: number): HTMLElement {
  const track = el('div', '', 'bar');
  // The same numbers are written next to every bar.
  track.setAttribute('aria-hidden', 'true');
  for (const [className, value] of parts) {
    const fill = el('span', '', className);
    fill.style.width = `${total > 0 ? Math.min(100, (value / total) * 100) : 0}%`;
    track.append(fill);
  }
  return track;
}
