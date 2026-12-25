import type { Note } from './sounds';

/** Pitch as semitones from middle C, then the beat it starts on and how many beats it lasts. */
type Step = readonly [semitone: number, beat: number, beats: number];

const MIDDLE_C_HZ = 261.63;
const hz = (semitone: number): number => MIDDLE_C_HZ * 2 ** (semitone / 12);

interface Tune {
  readonly beatS: number;
  readonly melody: readonly Step[];
  readonly chords: readonly Step[];
  readonly bass: readonly Step[];
  /** Beats with a soft clap, like paper. */
  readonly claps: readonly number[];
}

/** A small music box: a clear melody with a glint an octave up, quiet chords and a bass. */
function notesOf({ beatS, melody, chords, bass, claps }: Tune): readonly Note[] {
  const line = (steps: readonly Step[], wave: Note['wave'], volume: number, shift = 0): Note[] =>
    steps.map(([semitone, beat, beats]) => ({ wave, from: hz(semitone + shift), start: beat * beatS, length: beats * beatS, volume }));
  return [
    ...line(melody, 'triangle', 0.26),
    ...line(melody, 'sine', 0.06, 12),
    ...line(chords, 'triangle', 0.07),
    ...line(bass, 'triangle', 0.2),
    ...claps.map((beat): Note => ({ wave: 'noise', from: 2200, to: 1300, start: beat * beatS, length: 0.09, volume: 0.12 })),
  ];
}

const C_MAJOR = [4, 7, 12];
const F_MAJOR = [5, 9, 12];
const G_MAJOR = [2, 7, 11];
const chord = (tones: readonly number[], beat: number, beats: number): Step[] => tones.map((tone) => [tone, beat, beats]);

/** A step of the path is done: about two and a half seconds. */
export const VICTORY = notesOf({
  beatS: 0.3,
  melody: [[7, 0, 0.6], [12, 0.5, 0.6], [16, 1, 0.6], [19, 1.5, 1.4], [17, 2.5, 0.6], [21, 3, 0.6], [19, 3.5, 0.6], [24, 4, 4]],
  chords: [...chord(C_MAJOR, 1.5, 1), ...chord(F_MAJOR, 2.5, 1), ...chord(C_MAJOR, 4, 3.5)],
  bass: [[-12, 0.5, 1], [-5, 1.5, 1], [-7, 2.5, 1], [-5, 3.5, 0.6], [-12, 4, 3]],
  claps: [1.5, 2.5, 3.5, 4],
});

/** A boss is beaten: the same tune, answered and brought home. */
export const BIG_VICTORY = notesOf({
  beatS: 0.3,
  melody: [
    [7, 0, 0.6], [12, 0.5, 0.6], [16, 1, 0.6], [19, 1.5, 1.4], [17, 2.5, 0.6], [21, 3, 0.6], [19, 3.5, 1],
    [16, 4.5, 0.6], [17, 5, 0.6], [19, 5.5, 1.4], [14, 6.5, 0.6], [17, 7, 0.6], [16, 7.5, 1.2],
    [19, 8.5, 0.6], [21, 9, 0.6], [23, 9.5, 0.6], [24, 10, 1.2], [28, 11, 0.8], [24, 11.5, 5],
  ],
  chords: [
    ...chord(C_MAJOR, 1.5, 1), ...chord(F_MAJOR, 2.5, 1.5), ...chord(C_MAJOR, 5.5, 1), ...chord(G_MAJOR, 6.5, 1),
    ...chord(C_MAJOR, 7.5, 1), ...chord(G_MAJOR, 9, 1), ...chord(C_MAJOR, 10, 1.4), ...chord(C_MAJOR, 11.5, 4.5),
  ],
  bass: [[-12, 0.5, 1], [-5, 1.5, 1], [-7, 2.5, 1.5], [-12, 4.5, 1], [-8, 5.5, 1], [-5, 6.5, 1], [-12, 7.5, 1], [-5, 8.5, 1.4], [-12, 10, 1.4], [-12, 11.5, 4]],
  claps: [1.5, 2.5, 3.5, 5.5, 6.5, 7.5, 8.5, 9, 9.5, 10, 11.5],
});
