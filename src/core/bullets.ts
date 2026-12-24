export interface Bullet {
  readonly id: number;
  /** Lane units: lane i spans i..i+1, so its centre is i + 0.5. Fixed once fired. */
  readonly x: number;
  /** Field units, same scale as SessionState.progress; decreases as the bullet flies up. */
  readonly y: number;
}

export interface BulletStep {
  readonly flying: Bullet[];
  /** Lanes hit during this step, in firing order. */
  readonly hitLanes: number[];
}

export interface BulletField {
  /** The falling row's bottom edge; a bullet at or above it has reached the row. */
  readonly hitLine: number;
  /** Half an option's width in lane units; the rest of the lane is a gap. */
  readonly targetHalfWidth: number;
  /** Bullets that slipped through a gap disappear here. */
  readonly exitY: number;
}

/** Lane whose option covers x, or null when x is in a gap between options. */
export function laneHitAt(x: number, targetHalfWidth: number): number | null {
  const lane = Math.floor(x);
  return Math.abs(x - (lane + 0.5)) <= targetHalfWidth ? lane : null;
}

/** Moves bullets up, reports option hits and lets bullets aimed at a gap fly on. */
export function advanceBullets(bullets: readonly Bullet[], distance: number, field: BulletField): BulletStep {
  const flying: Bullet[] = [];
  const hitLanes: number[] = [];
  for (const bullet of bullets) {
    const y = bullet.y - distance;
    const lane = y <= field.hitLine ? laneHitAt(bullet.x, field.targetHalfWidth) : null;
    if (lane !== null) hitLanes.push(lane);
    else if (y > field.exitY) flying.push({ ...bullet, y });
  }
  return { flying, hitLanes };
}
