import { randomInt, type Rng } from './rng';
import type { VarietyRules } from './variety';

/** Two options trade places while the row falls from `from` to `to` (0..1). */
export interface Swap {
  readonly a: number;
  readonly b: number;
  readonly from: number;
  readonly to: number;
}

export type SwapRules = Pick<VarietyRules, 'swapShare' | 'swapStarts' | 'swapLength'>;

/** Decides whether the options of a question trade places, and which ones. */
export function planSwaps(laneCount: number, rules: SwapRules, rng: Rng): Swap[] {
  if (laneCount < 2 || rng.next() >= rules.swapShare) return [];
  return rules.swapStarts.map((from) => {
    const a = randomInt(rng, laneCount);
    const b = (a + 1 + randomInt(rng, laneCount - 1)) % laneCount;
    return { a, b, from, to: from + rules.swapLength };
  });
}

/** The options that will trade places within `warning` (0..1) from now. */
export function restlessAt(progress: number, swaps: readonly Swap[], warning: number): number[] {
  return swaps.flatMap(({ a, b, from }) => (progress >= from - warning && progress < from ? [a, b] : []));
}

/** Slow start and end, so the eye can follow. */
const ease = (t: number): number => t * t * (3 - 2 * t);

/** Centre of every option in lane units. With `isSettled`, a swap that has begun counts as done. */
export function positionsAt(progress: number, laneCount: number, swaps: readonly Swap[], isSettled = false): number[] {
  const centres = Array.from({ length: laneCount }, (_, lane) => lane + 0.5);
  for (const { a, b, from, to } of swaps) {
    if (progress <= from) break;
    const share = isSettled ? 1 : ease(Math.min(1, (progress - from) / (to - from)));
    const [xa = 0, xb = 0] = [centres[a], centres[b]];
    centres[a] = xa + (xb - xa) * share;
    centres[b] = xb + (xa - xb) * share;
  }
  return centres;
}
