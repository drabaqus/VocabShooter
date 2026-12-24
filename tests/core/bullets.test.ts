import { describe, expect, it } from 'vitest';
import { advanceBullets, laneHitAt } from '../../src/core/bullets';

const field = { hitLine: 0.4, targetHalfWidth: 0.4, exitY: -0.2 };

describe('laneHitAt', () => {
  it.each([
    [0.5, 0],
    [1.2, 1],
    [2.85, 2],
    [1, null],
    [0.05, null],
    [3, null],
  ])('x %f → %s', (x, lane) => {
    expect(laneHitAt(x, 0.4)).toBe(lane);
  });
});

describe('advanceBullets', () => {
  it('moves bullets up and reports the lanes they hit', () => {
    const step = advanceBullets([{ id: 1, x: 0.5, y: 1 }, { id: 2, x: 1.3, y: 0.5 }], 0.2, field);
    expect(step.flying).toEqual([{ id: 1, x: 0.5, y: 0.8 }]);
    expect(step.hitLanes).toEqual([1]);
  });

  it('lets a bullet aimed at a gap pass the row, then removes it at the exit', () => {
    const passed = advanceBullets([{ id: 1, x: 1, y: 0.5 }], 0.2, field);
    expect(passed.hitLanes).toEqual([]);
    expect(passed.flying).toHaveLength(1);
    expect(advanceBullets(passed.flying, 0.6, field)).toEqual({ flying: [], hitLanes: [] });
  });
});
