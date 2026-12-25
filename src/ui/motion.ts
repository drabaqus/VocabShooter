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

/** Shares of the elephant's width. Most of the water falls away from it, to the left. */
const WATER = { drops: 44, everyMs: 26, flightMs: 900, height: 0.46, front: -0.4, back: -0.22, fall: 0.55, size: 0.044 };

/** A fountain of drops that rises from a point of the node, given in shares of its size; the width is that of the elephant. */
export function spout(node: HTMLElement, x: number, y: number, width: number): void {
  if (isCalm() || !node.isConnected) return;
  const jet = document.createElement('span');
  jet.className = 'jet';
  Object.assign(jet.style, { left: `${x * 100}%`, bottom: `${(1 - y) * 100}%`, height: `${WATER.height * width}px` });
  node.append(jet);
  animate(jet, [{ transform: 'scaleY(0)' }, { transform: 'scale(1)', offset: 0.14 }, { transform: 'scale(1.15, .9)', offset: 0.4 }, { transform: 'scale(.95, 1)', offset: 0.65 }, { transform: 'scale(1, .92)', offset: 0.86 }, { transform: 'scale(.3, 0)' }],
    { duration: WATER.drops * WATER.everyMs + WATER.flightMs * 0.4, easing: 'ease-in-out', fill: 'both' })?.addEventListener('finish', () => jet.remove());
  for (let i = 0; i < WATER.drops; i++) {
    const drop = document.createElement('span');
    drop.className = 'drop';
    const size = width * WATER.size * (0.7 + (i % 4) * 0.2);
    Object.assign(drop.style, { left: `calc(${x * 100}% - ${size / 2}px)`, top: `${y * 100}%`, width: `${size}px`, height: `${size * 1.25}px` });
    // Steps of three and five spread the drops evenly without looking like a pattern.
    const isFront = i % 3 !== 0;
    const side = (isFront ? WATER.front : -WATER.back) * width * (0.25 + 0.75 * ((i * 3) % 5) / 4);
    const top = -WATER.height * width * (0.75 + 0.25 * ((i * 5) % 7) / 6);
    node.append(drop);
    animate(drop, [
      { transform: 'scale(.6)', opacity: 1, easing: 'cubic-bezier(.2, .7, .5, 1)' },
      { transform: `translate(${side * 0.55}px, ${top}px)`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.5, 0, .9, .6)' },
      { transform: `translate(${side}px, ${WATER.fall * width}px) scale(.7)`, opacity: 0.2 },
    ], { duration: WATER.flightMs, delay: i * WATER.everyMs, easing: 'linear', fill: 'both' })?.addEventListener('finish', () => drop.remove());
  }
}
