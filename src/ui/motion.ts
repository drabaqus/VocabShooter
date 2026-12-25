import type { MoveId } from '../config/farm';

/** Players who asked their phone for less motion get none. */
const isCalm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function animate(node: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Animation | null {
  return isCalm() ? null : node.animate(frames, options);
}

/** How things on the farm answer a tap. */
const MOVES: Readonly<Record<MoveId, { readonly frames: Keyframe[]; readonly ms: number }>> = {
  hop: { ms: 700, frames: [
    { transform: 'none' }, { transform: 'scale(1.12, .85)', offset: 0.12 }, { transform: 'translateY(-45%) scale(.94, 1.08)', offset: 0.35 },
    { transform: 'scale(1.1, .88)', offset: 0.58 }, { transform: 'translateY(-16%)', offset: 0.76 }, { transform: 'none' },
  ] },
  sway: { ms: 900, frames: [0, -9, 8, -5, 3, 0].map((deg) => ({ transform: `rotate(${deg}deg)`, transformOrigin: '50% 100%' })) },
  flutter: { ms: 1800, frames: [
    { transform: 'none' }, { transform: 'translate(-60%, -45%) rotate(-14deg)' }, { transform: 'translate(-130%, 20%) rotate(10deg)' },
    { transform: 'translate(-50%, 70%) rotate(-8deg)' }, { transform: 'none' },
  ] },
  drive: { ms: 1500, frames: [
    { transform: 'none' }, { transform: 'translate(-6%, -2%) rotate(-2deg)' }, { transform: 'translateX(45%) rotate(1deg)' },
    { transform: 'translate(20%, -2%)' }, { transform: 'none' },
  ] },
  bounce: { ms: 500, frames: [{ transform: 'none' }, { transform: 'scale(1.15, .86)' }, { transform: 'scale(.92, 1.1)' }, { transform: 'none' }] },
};

export function move(node: Element, id: MoveId): void {
  const { frames, ms } = MOVES[id];
  for (const running of node.getAnimations()) running.cancel();
  animate(node, frames, { duration: ms, easing: 'ease-in-out' });
}

const DROPS = 12;

/** Water drops from a point (shares of the node's size) in an arc to one side and down. */
export function splash(node: HTMLElement, fromX: number, fromY: number): void {
  if (isCalm()) return;
  for (let i = 0; i < DROPS; i++) {
    const drop = document.createElement('span');
    drop.className = 'drop';
    drop.style.left = `${fromX * 100}%`;
    drop.style.top = `${fromY * 100}%`;
    node.append(drop);
    const reach = -(0.15 + 0.75 * (i / DROPS)) * node.clientWidth;
    const height = node.clientWidth * (0.18 + 0.1 * (i % 3));
    animate(drop, [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${reach * 0.5}px, ${-height}px)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(${reach}px, ${node.clientWidth * 0.55}px) scale(.6)`, opacity: 0 },
    ], { duration: 850, delay: i * 45, easing: 'ease-out', fill: 'both' })?.addEventListener('finish', () => drop.remove());
  }
}
