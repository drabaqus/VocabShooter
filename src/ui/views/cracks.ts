/** Crack lines as fractions of the box, spreading from the bottom edge where bullets hit. */
type Point = readonly [x: number, y: number];

const CRACKS: ReadonlyArray<readonly Point[]> = [
  [[0.5, 1], [0.46, 0.88], [0.52, 0.81]],
  [[0.46, 0.88], [0.33, 0.81], [0.27, 0.86]],
  [[0.52, 0.81], [0.68, 0.88], [0.76, 0.79]],
  [[0.33, 0.81], [0.2, 0.91], [0.14, 0.8]],
  [[0.68, 0.88], [0.71, 1]],
  [[0.76, 0.79], [0.87, 0.85], [0.97, 0.73]],
  [[0.36, 0], [0.41, 0.11], [0.35, 0.18]],
  [[0.41, 0.11], [0.56, 0.17], [0.63, 0.06]],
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
