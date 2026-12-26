import { describe, expect, it } from 'vitest';
import { Trigger } from '../../src/core/trigger';

const RULES = { firstShotDelayMs: 1000, triggerDelayMs: 100, tapIntervalMs: 160, waitingTaps: 2, firstTapDelayMs: 300 };
const HOLD_MS = 400;

/** How many shots leave in this time, at 50 ticks a second. */
function count(trigger: Trigger, ms: number, isInPlace = true): number {
  let shots = 0;
  for (let t = 0; t < ms; t += 20) shots += trigger.shots(20, HOLD_MS, isInPlace).length;
  return shots;
}

describe('Trigger', () => {
  it('fires once for a tap, at once', () => {
    const trigger = new Trigger(RULES);
    trigger.tap();
    expect(trigger.shots(20, HOLD_MS, true)).toEqual([0]);
    expect(count(trigger, 1000)).toBe(0);
  });

  it('fires faster for tapping faster, up to a limit', () => {
    const tapEvery = (gapMs: number): number => {
      const trigger = new Trigger(RULES);
      let shots = 0;
      for (let t = 0; t < 2000; t += gapMs) {
        trigger.tap();
        shots += count(trigger, gapMs);
      }
      return shots;
    };
    expect(tapEvery(400)).toBe(5);
    expect(tapEvery(200)).toBe(10);
    expect(tapEvery(40)).toBeLessThanOrEqual(13);
    expect(tapEvery(40)).toBeGreaterThanOrEqual(12);
  });

  it('keeps only a few taps, so it does not go on alone', () => {
    const trigger = new Trigger(RULES);
    for (let i = 0; i < 10; i++) trigger.tap();
    expect(count(trigger, 3000)).toBe(2);
  });

  it('waits with a tapped shot until the cannon is in place', () => {
    const trigger = new Trigger(RULES);
    trigger.tap();
    expect(count(trigger, 200, false)).toBe(0);
    expect(count(trigger, 20)).toBe(1);
  });

  it('keeps the start of a question quiet, then fires a single one of the early taps', () => {
    const trigger = new Trigger(RULES);
    trigger.tap();
    trigger.reset();
    for (let i = 0; i < 5; i++) trigger.tap();
    expect(count(trigger, RULES.firstTapDelayMs - 20)).toBe(0);
    expect(count(trigger, 1000)).toBe(1);
  });

  it('goes on by itself when the finger stays down after a tap', () => {
    const trigger = new Trigger(RULES);
    trigger.tap();
    trigger.hold(true);
    expect(count(trigger, HOLD_MS - 20)).toBe(1);
    expect(count(trigger, HOLD_MS * 2)).toBe(2);
  });

  it('fires once for a short tap on a button, and lets quick taps beat holding', () => {
    const trigger = new Trigger(RULES);
    let shots = 0;
    for (let i = 0; i < 10; i++) {
      trigger.tap();
      trigger.hold(true);
      shots += count(trigger, 120);
      trigger.hold(false);
      shots += count(trigger, 80);
    }
    expect(shots).toBe(10);
  });

  it('fires on its own while held', () => {
    const trigger = new Trigger(RULES);
    trigger.hold(true);
    expect(count(trigger, 1000)).toBe(3);
    trigger.hold(false);
    expect(count(trigger, 1000)).toBe(0);
  });
});
