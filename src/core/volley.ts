import type { Bullet } from './bullets';
import type { GameRules } from './types';

/** The bullets of one shot, side by side around x. flownMs is how long ago it was fired. */
export function newVolley(firstId: number, x: number, flownMs: number, rules: GameRules): Bullet[] {
  // The rest of the tick still moves it by a whole step, so a late shot starts further back.
  const y = rules.cannonPosition + (rules.bulletSpeed * flownMs) / 1000;
  return Array.from({ length: rules.bulletsPerShot }, (_, i) => ({
    id: firstId + i,
    x: x + (i - (rules.bulletsPerShot - 1) / 2) * rules.bulletSpread,
    y,
  }));
}
