export interface Bullet {
  readonly id: number;
  /** Lane units: lane i spans i..i+1, so its centre is i + 0.5. Fixed once fired. */
  readonly x: number;
  /** Field units, same scale as SessionState.progress; decreases as the bullet flies up. */
  readonly y: number;
}

export interface BulletStep {
  readonly flying: Bullet[];
  /** Options hit during this step, by their starting lane, in firing order. */
  readonly hitLanes: number[];
}

export interface BulletField {
  /** The falling row's bottom edge; a bullet at or above it has reached the row. */
  readonly hitLine: number;
  /** Where each option's centre is, in lane units; null for an option that cannot be hit. */
  readonly centres: ReadonlyArray<number | null>;
  /** Half an option's width in lane units; the rest of the lane is a gap. */
  readonly targetHalfWidth: number;
  /** Bullets that slipped through a gap disappear here. */
  readonly exitY: number;
}

/** The option that covers x, the nearest one while two pass each other, or null in a gap. */
export function optionHitAt(x: number, centres: BulletField['centres'], targetHalfWidth: number): number | null {
  let hit: number | null = null;
  let nearest = targetHalfWidth;
  centres.forEach((centre, option) => {
    if (centre === null || Math.abs(x - centre) > nearest) return;
    hit = option;
    nearest = Math.abs(x - centre);
  });
  return hit;
}

/** Moves bullets up, reports option hits and lets bullets aimed at a gap fly on. */
export function advanceBullets(bullets: readonly Bullet[], distance: number, field: BulletField): BulletStep {
  const flying: Bullet[] = [];
  const hitLanes: number[] = [];
  for (const bullet of bullets) {
    const y = bullet.y - distance;
    const lane = y <= field.hitLine ? optionHitAt(bullet.x, field.centres, field.targetHalfWidth) : null;
    if (lane !== null) hitLanes.push(lane);
    else if (y > field.exitY) flying.push({ ...bullet, y });
  }
  return { flying, hitLanes };
}
