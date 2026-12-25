import type { GameRules } from './types';

type TriggerRules = Pick<GameRules, 'firstShotDelayMs' | 'triggerDelayMs' | 'tapIntervalMs' | 'firstTapDelayMs' | 'waitingTaps'>;

/** Decides when shots leave: one for every tap, and one after another while the trigger is held. */
export class Trigger {
  private isHeld = false;
  /** Until the next shot while the trigger is held. */
  private cooldownMs = 0;
  /** What is left of the time between two held shots; letting go and holding again does not fire faster. */
  private reloadMs = 0;
  /** The same for tapped shots, which may come sooner. */
  private tapReloadMs = 0;
  /** Taps that came while the last shot was not over yet. */
  private taps = 0;
  private deafMs = 0;

  constructor(private readonly rules: TriggerRules) {}

  hold(isHeld: boolean): void {
    if (isHeld && !this.isHeld) this.cooldownMs = Math.max(this.rules.triggerDelayMs, this.reloadMs, this.deafMs);
    this.isHeld = isHeld;
  }

  tap(): void {
    // One is kept from the first moments of a question: the button must never feel dead, and one shot never answers.
    this.taps = Math.min(this.deafMs > 0 ? 1 : this.rules.waitingTaps, this.taps + 1);
  }

  /** Another question came: what was meant for the last one must not hit this one. */
  reset(): void {
    this.cooldownMs = this.rules.firstShotDelayMs;
    this.deafMs = this.rules.firstTapDelayMs;
    this.taps = 0;
  }

  /** The shots of this tick, each as the time since it left. Tapped ones wait until the cannon is in place. */
  shots(dt: number, holdIntervalMs: number, isInPlace: boolean): number[] {
    this.reloadMs = Math.max(0, this.reloadMs - dt);
    this.tapReloadMs = Math.max(0, this.tapReloadMs - dt);
    this.deafMs = Math.max(0, this.deafMs - dt);
    if (this.taps > 0) {
      if (this.tapReloadMs > 0 || this.deafMs > 0 || !isInPlace) return [];
      this.taps -= 1;
      this.tapReloadMs = this.rules.tapIntervalMs;
      // A finger that stays down after its tap goes on from here, so a short tap is never two shots.
      this.cooldownMs = this.reloadMs = holdIntervalMs;
      return [0];
    }
    const flown: number[] = [];
    if (this.isHeld) this.cooldownMs -= dt;
    while (this.isHeld && this.cooldownMs <= 0) {
      // A bullet fired part-way through this tick has already flown for the rest of it.
      flown.push(-this.cooldownMs);
      this.cooldownMs += holdIntervalMs;
      this.reloadMs = this.cooldownMs;
      this.tapReloadMs = this.rules.tapIntervalMs;
    }
    return flown;
  }
}
