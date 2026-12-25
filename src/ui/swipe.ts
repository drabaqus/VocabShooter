import { SWIPE } from '../config/gestures';

export type SwipeStep = 1 | -1;

/** Which way a finger went: 1 for the next page, -1 for the one before, null when it was no swipe. */
export function swipeStep(dx: number, dy: number, dir: 'ltr' | 'rtl'): SwipeStep | null {
  if (Math.abs(dx) < SWIPE.leastPx || Math.abs(dx) < Math.abs(dy) * SWIPE.steepness) return null;
  // The next page lies to the left of this one when the language runs from right to left.
  return dx > 0 === (dir === 'rtl') ? 1 : -1;
}

/** Only for fingers: a mouse has the buttons. Scrolling up and down cancels the pointer by itself. */
export function onSwipe(node: HTMLElement, dir: 'ltr' | 'rtl', act: (step: SwipeStep) => void): void {
  let start: PointerEvent | null = null;
  node.addEventListener('pointerdown', (e) => {
    start = e.pointerType === 'touch' && e.isPrimary ? e : null;
  });
  node.addEventListener('pointercancel', () => {
    start = null;
  });
  node.addEventListener('pointerup', (e) => {
    if (start === null || !e.isPrimary) return;
    const step = swipeStep(e.clientX - start.clientX, e.clientY - start.clientY, dir);
    start = null;
    if (step !== null) act(step);
  });
}
