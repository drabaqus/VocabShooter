import type { GameRules } from './types';

type TriggerRules = Pick<GameRules, 'firstShotDelayMs' | 'triggerDelayMs' | 'tapIntervalMs' | 'firstTapDelayMs' | 'waitingTaps'>;

/** Decides when shots leave: one after another while the trigger is held, or one for every tap. */
export class Trigger {
  private isHeld = false;
  /** Until the next shot while the trigger is held. */
  private cooldownMs = 0;
  /** Until the last shot is over; letting go and pressing again does not fire faster. */
  private reloadMs = 0;
  /** Taps that came while the last shot was not over yet. */
  private taps = 0;
  private deafMs = 0;

  constructor(private readonly rules: TriggerRules) {}

  hold(isHeld: boolean): void {
    if (isHeld && !this.isHeld) this.cooldownMs = Math.max(this.rules.triggerDelayMs, this.reloadMs);
    this.isHeld = isHeld;
  }

  tap(): void {
    if (this.deafMs <= 0) this.taps = Math.min(this.rules.waitingTaps, this.taps + 1);
  }

  /** Another question came: what was meant for the last one must not hit this one. */
  reset(): void {
    this.cooldownMs = this.rules.firstShotDelayMs;
    this.deafMs = this.rules.firstTapDelayMs;
    this.taps = 0;
  }

  /** The shots of this tick, each as the time since it left. Tapped ones wait until the cannon is in place. */
  shots(dt: number, holdIntervalMs: number, isInPlace: boolean): number[] {
    const flown: number[] = [];
    this.reloadMs = Math.max(0, this.reloadMs - dt);
    this.deafMs = Math.max(0, this.deafMs - dt);
    if (this.taps > 0 && this.reloadMs === 0 && isInPlace) {
      this.taps -= 1;
      this.reloadMs = this.rules.tapIntervalMs;
      flown.push(0);
    }
    if (this.isHeld) this.cooldownMs -= dt;
    while (this.isHeld && this.cooldownMs <= 0) {
      // A bullet fired part-way through this tick has already flown for the rest of it.
      flown.push(-this.cooldownMs);
      this.cooldownMs += holdIntervalMs;
      this.reloadMs = this.cooldownMs;
    }
    return flown;
  }
}
