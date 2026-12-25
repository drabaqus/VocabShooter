import { SHOT_PITCH } from '../config/sounds';

/** Quick shots climb in pitch, one after another; after a rest they start low again. */
export function createShotPitch(): (nowMs: number) => number {
  let last = -Infinity;
  let run = 0;
  return (nowMs) => {
    run = nowMs - last <= SHOT_PITCH.restMs ? run + 1 : 0;
    last = nowMs;
    return Math.min(SHOT_PITCH.highest, 1 + run * SHOT_PITCH.rise);
  };
}
