import { expect, it } from 'vitest';
import { SHOT_PITCH } from '../../src/config/sounds';
import { createShotPitch } from '../../src/ui/shotPitch';

it('climbs with quick shots, stays below the highest, and starts again after a rest', () => {
  const pitch = createShotPitch();
  const quick = Array.from({ length: 30 }, (_, i) => pitch(i * 100));
  expect(quick[0]).toBe(1);
  expect(quick[1]).toBeGreaterThan(1);
  expect(Math.max(...quick)).toBe(SHOT_PITCH.highest);
  expect(pitch(3000 + SHOT_PITCH.restMs)).toBe(1);
});
