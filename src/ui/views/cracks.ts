/** Crack lines as fractions of the box, spreading from the bottom edge where bullets hit. */
type Point = readonly [x: number, y: number];

const CRACKS: ReadonlyArray<readonly Point[]> = [
  [[0.5, 1], [0.46, 0.8], [0.53, 0.66]],
  [[0.46, 0.8], [0.34, 0.68], [0.3, 0.45]],
  [[0.53, 0.66], [0.68, 0.55], [0.72, 0.3], [0.82, 0.18]],
  [[0.34, 0.68], [0.17, 0.74], [0.05, 0.6]],
  [[0.3, 0.45], [0.36, 0.22], [0.31, 0]],
  [[0.68, 0.55], [0.84, 0.66], [0.97, 0.58]],
  [[0.53, 0.66], [0.5, 0.36], [0.57, 0.16], [0.54, 0]],
  [[0.3, 0.45], [0.13, 0.32], [0.09, 0.05]],
];

/** How many lines each stage shows; the last stage is just before the option breaks. */
const LINES_PER_STAGE = [1, 3, 5, CRACKS.length] as const;

export const CRACK_STAGES = LINES_PER_STAGE.length;

export function crackLines(stage: number): ReadonlyArray<readonly Point[]> {
  return CRACKS.slice(0, LINES_PER_STAGE[stage - 1] ?? 0);
}

/** Stage for a share of the hits needed; 0 means intact. */
export function crackStage(share: number): number {
  return Math.min(CRACK_STAGES, Math.ceil(share * CRACK_STAGES));
}
