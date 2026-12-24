/** Logical canvas size (portrait); Phaser scales it to fit the screen. */
export const VIEW = { width: 720, height: 1280 } as const;

export const LAYOUT = {
  promptY: 150,
  hudY: 48,
  hudMarginX: 32,
  fallTopY: 330,
  fallBottomY: 1040,
  cannonY: 1170,
  targetHeight: 110,
  targetPaddingX: 8,
  targetCornerRadius: 22,
  bulletRadius: 9,
  /** Bullets drawn at once; more than can be in flight with the fire rate in game.ts. */
  bulletPoolSize: 24,
  cannonWidth: 80,
  cannonHeight: 60,
  recoilPx: 8,
  recoilMs: 50,
  /** How much an option grows by the time it has taken all the hits it needs. */
  targetGrowMax: 0.25,
  hitPunchScale: 0.06,
  hitPunchMs: 70,
  crackWidth: 4,
  /** Distance of the two result lines (word and meaning) from the option's centre. */
  resultLineOffset: 25,
  /** Options that played no part fade so the player reads the ones that matter. */
  unrelatedAlpha: 0.25,
} as const;

/** The broken option's pieces; the negative depth keeps them behind the words. */
export const SHATTER = {
  columns: 5,
  rows: 2,
  spreadPx: 70,
  fallPx: 260,
  spinDeg: 80,
  rowSpinDeg: 25,
  ms: 650,
  depth: -1,
} as const;

/** Width of an option before it is hit; leaves room to grow and still stay inside its lane. */
export function optionWidth(laneCount: number): number {
  return (VIEW.width / laneCount - LAYOUT.targetPaddingX * 2) / (1 + LAYOUT.targetGrowMax);
}

export const FONT = {
  family: 'Vazirmatn, Tahoma, sans-serif',
  promptSize: 72,
  optionSize: 44,
  optionMinSize: 22,
  resultSize: 36,
  hudSize: 34,
} as const;

export const COLORS = {
  background: 0x14182b,
  target: 0x2f6fde,
  targetCorrect: 0x2fbf71,
  targetWrong: 0xe0475b,
  cannon: 0xf2c14e,
  bullet: 0xfff3c4,
  crack: 0x0d1226,
  text: '#ffffff',
  promptText: '#f2c14e',
} as const;
