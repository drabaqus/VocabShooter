import { randomInt, shuffle, type Rng } from '../rng';
import { fewerOptions } from './fewerOptions';
import type { PowerUp } from './PowerUp';
import { slowFall } from './slowFall';
import { tripleShot } from './tripleShot';

export type { PowerUp } from './PowerUp';

/** Registry of id → power-up. Add one by adding a file and one entry here. */
export const powerUps: ReadonlyMap<string, PowerUp> = new Map(
  [tripleShot, slowFall, fewerOptions].map((power) => [power.id, power]),
);

export function getPowerUp(id: string): PowerUp | undefined {
  return powerUps.get(id);
}

/** A random one of these power-ups, not the last one again when there is a choice. */
export function pickPower(ids: readonly string[], lastId: string | undefined, rng: Rng): PowerUp | null {
  const others = ids.filter((id) => id !== lastId);
  const choices = others.length > 0 ? others : ids;
  return getPowerUp(choices[randomInt(rng, choices.length)] ?? '') ?? null;
}

/** The wrong options a power-up or a hint takes away. At least one always stays, or there is no question. */
export function removedOptions(power: Pick<PowerUp, 'removesOptions'> | null, correctLane: number, laneCount: number, rng: Rng): number[] {
  const count = Math.min(power?.removesOptions ?? 0, laneCount - 2);
  if (count <= 0) return [];
  const wrong = Array.from({ length: laneCount }, (_, lane) => lane).filter((lane) => lane !== correctLane);
  return shuffle(rng, wrong).slice(0, count);
}
