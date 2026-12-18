export interface Bullet {
  readonly id: number;
  readonly lane: number;
  /** Field units, same scale as SessionState.progress; decreases as the bullet flies up. */
  readonly y: number;
}

export interface BulletStep {
  readonly flying: Bullet[];
  readonly hits: Bullet[];
}

/**
 * Moves bullets up and splits off those that reached the falling row.
 * hitLine is the row's bottom edge; anything at or above it has hit.
 */
export function advanceBullets(bullets: readonly Bullet[], distance: number, hitLine: number): BulletStep {
  const flying: Bullet[] = [];
  const hits: Bullet[] = [];
  for (const bullet of bullets) {
    const y = bullet.y - distance;
    if (y <= hitLine) hits.push(bullet);
    else flying.push({ ...bullet, y });
  }
  return { flying, hits };
}
