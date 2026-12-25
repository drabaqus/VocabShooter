/** One tone or puff of noise. Times are seconds, frequencies Hz, volume 0..1. */
export interface Note {
  readonly wave: 'sine' | 'triangle' | 'noise';
  readonly from: number;
  /** Frequency at the end; the same as `from` when missing. */
  readonly to?: number;
  readonly start: number;
  readonly length: number;
  readonly volume: number;
}

export interface Sound {
  readonly notes: readonly Note[];
  /** Repeats closer together than this are dropped, so quick events never pile up. */
  readonly minGapMs: number;
}

/** Shots that follow each other within restMs climb by `rise` each. */
export const SHOT_PITCH = { rise: 0.05, highest: 1.6, restMs: 380 } as const;

export const SOUND_VOLUME = 0.8;

/**
 * All sound effects. Shots and hits come several times a second and stay very quiet.
 * A wrong answer sounds soft and low, never like an alarm: mistakes are part of learning.
 */
export const SOUNDS = {
  shoot: { minGapMs: 80, notes: [
    { wave: 'noise', from: 900, to: 300, start: 0, length: 0.06, volume: 0.1 },
    { wave: 'sine', from: 210, to: 90, start: 0, length: 0.07, volume: 0.12 },
  ] },
  hit: { minGapMs: 60, notes: [
    { wave: 'triangle', from: 420, to: 330, start: 0, length: 0.06, volume: 0.16 },
  ] },
  correct: { minGapMs: 200, notes: [
    { wave: 'noise', from: 2400, to: 700, start: 0, length: 0.18, volume: 0.22 },
    { wave: 'triangle', from: 659, start: 0.05, length: 0.18, volume: 0.28 },
    { wave: 'triangle', from: 988, start: 0.15, length: 0.35, volume: 0.28 },
  ] },
  wrong: { minGapMs: 200, notes: [
    { wave: 'sine', from: 294, start: 0, length: 0.2, volume: 0.3 },
    { wave: 'sine', from: 233, start: 0.15, length: 0.35, volume: 0.3 },
  ] },
  power: { minGapMs: 200, notes: [
    { wave: 'triangle', from: 523, to: 1047, start: 0, length: 0.22, volume: 0.22 },
    { wave: 'sine', from: 1568, start: 0.18, length: 0.3, volume: 0.12 },
  ] },
  boss: { minGapMs: 500, notes: [
    { wave: 'triangle', from: 131, to: 98, start: 0, length: 0.45, volume: 0.35 },
    { wave: 'triangle', from: 156, to: 117, start: 0.3, length: 0.5, volume: 0.3 },
  ] },
  bossDown: { minGapMs: 500, notes: [
    { wave: 'triangle', from: 392, to: 98, start: 0, length: 0.4, volume: 0.3 },
    { wave: 'triangle', from: 784, start: 0.4, length: 0.16, volume: 0.25 },
    { wave: 'triangle', from: 1047, start: 0.52, length: 0.5, volume: 0.28 },
  ] },
  caw: { minGapMs: 500, notes: [
    { wave: 'triangle', from: 520, to: 330, start: 0.35, length: 0.14, volume: 0.22 },
    { wave: 'triangle', from: 500, to: 300, start: 0.55, length: 0.2, volume: 0.22 },
  ] },
  tick: { minGapMs: 500, notes: [
    { wave: 'sine', from: 880, start: 0, length: 0.07, volume: 0.2 },
  ] },
  water: { minGapMs: 300, notes: [
    { wave: 'sine', from: 500, to: 950, start: 0, length: 0.09, volume: 0.25 },
    { wave: 'sine', from: 650, to: 1200, start: 0.11, length: 0.09, volume: 0.25 },
    { wave: 'sine', from: 450, to: 880, start: 0.24, length: 0.12, volume: 0.25 },
    { wave: 'noise', from: 3000, to: 1500, start: 0, length: 0.4, volume: 0.08 },
  ] },
  buy: { minGapMs: 100, notes: [
    { wave: 'triangle', from: 988, start: 0, length: 0.08, volume: 0.25 },
    { wave: 'triangle', from: 1319, start: 0.08, length: 0.35, volume: 0.25 },
  ] },
  roundOver: { minGapMs: 500, notes: [
    { wave: 'triangle', from: 523, start: 0, length: 0.2, volume: 0.22 },
    { wave: 'triangle', from: 659, start: 0.12, length: 0.2, volume: 0.22 },
    { wave: 'triangle', from: 784, start: 0.24, length: 0.45, volume: 0.22 },
  ] },
  badge: { minGapMs: 500, notes: [
    { wave: 'triangle', from: 523, start: 0, length: 0.16, volume: 0.25 },
    { wave: 'triangle', from: 659, start: 0.1, length: 0.16, volume: 0.25 },
    { wave: 'triangle', from: 784, start: 0.2, length: 0.16, volume: 0.25 },
    { wave: 'triangle', from: 1047, start: 0.32, length: 0.7, volume: 0.28 },
    { wave: 'sine', from: 2093, start: 0.36, length: 0.6, volume: 0.08 },
  ] },
  // Things on the farm, and the elephant.
  trumpet: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 330, to: 620, start: 0, length: 0.16, volume: 0.22 },
    { wave: 'triangle', from: 620, to: 540, start: 0.15, length: 0.32, volume: 0.24 },
    { wave: 'sine', from: 1240, to: 1080, start: 0.15, length: 0.3, volume: 0.06 },
  ] },
  coin: { minGapMs: 50, notes: [
    { wave: 'triangle', from: 1319, start: 0, length: 0.05, volume: 0.12 },
    { wave: 'triangle', from: 1760, start: 0.04, length: 0.12, volume: 0.12 },
  ] },
  pop: { minGapMs: 100, notes: [
    { wave: 'sine', from: 320, to: 760, start: 0, length: 0.09, volume: 0.25 },
  ] },
  chirp: { minGapMs: 300, notes: [
    { wave: 'sine', from: 1900, to: 2500, start: 0, length: 0.07, volume: 0.12 },
    { wave: 'sine', from: 2100, to: 2700, start: 0.11, length: 0.08, volume: 0.12 },
  ] },
  cluck: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 700, to: 480, start: 0, length: 0.07, volume: 0.2 },
    { wave: 'triangle', from: 760, to: 500, start: 0.13, length: 0.07, volume: 0.2 },
    { wave: 'triangle', from: 820, to: 1050, start: 0.27, length: 0.16, volume: 0.2 },
  ] },
  buzz: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 210, to: 250, start: 0, length: 0.25, volume: 0.2 },
    { wave: 'triangle', from: 250, to: 190, start: 0.25, length: 0.3, volume: 0.2 },
  ] },
  rustle: { minGapMs: 300, notes: [
    { wave: 'noise', from: 2600, to: 1400, start: 0, length: 0.22, volume: 0.14 },
    { wave: 'noise', from: 2200, to: 1200, start: 0.2, length: 0.3, volume: 0.12 },
  ] },
  bark: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 420, to: 240, start: 0, length: 0.09, volume: 0.28 },
    { wave: 'triangle', from: 440, to: 230, start: 0.18, length: 0.11, volume: 0.28 },
  ] },
  hoot: { minGapMs: 300, notes: [
    { wave: 'sine', from: 390, to: 370, start: 0, length: 0.16, volume: 0.25 },
    { wave: 'sine', from: 400, to: 330, start: 0.24, length: 0.34, volume: 0.25 },
  ] },
  baa: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 420, to: 390, start: 0, length: 0.12, volume: 0.2 },
    { wave: 'triangle', from: 440, to: 380, start: 0.12, length: 0.12, volume: 0.2 },
    { wave: 'triangle', from: 420, to: 330, start: 0.24, length: 0.3, volume: 0.2 },
  ] },
  neigh: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 900, to: 1100, start: 0, length: 0.1, volume: 0.16 },
    { wave: 'triangle', from: 1050, to: 700, start: 0.1, length: 0.18, volume: 0.18 },
    { wave: 'triangle', from: 760, to: 420, start: 0.28, length: 0.3, volume: 0.16 },
  ] },
  knock: { minGapMs: 300, notes: [
    { wave: 'sine', from: 220, to: 120, start: 0, length: 0.07, volume: 0.35 },
    { wave: 'sine', from: 220, to: 120, start: 0.16, length: 0.07, volume: 0.35 },
  ] },
  motor: { minGapMs: 300, notes: [
    { wave: 'triangle', from: 90, to: 120, start: 0, length: 0.18, volume: 0.3 },
    { wave: 'triangle', from: 95, to: 130, start: 0.2, length: 0.18, volume: 0.3 },
    { wave: 'triangle', from: 100, to: 170, start: 0.4, length: 0.4, volume: 0.3 },
  ] },
} as const satisfies Record<string, Sound>;

export type SoundId = keyof typeof SOUNDS;

/** The last seconds of a timed round are heard. */
export const COUNTDOWN_SECONDS = 5;

/** Hits climb by this share of the pitch until the option breaks. */
export const HIT_PITCH_RISE = 0.8;
