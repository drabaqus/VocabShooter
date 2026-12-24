/** Logical canvas size (portrait); Phaser scales it to fit the screen. */
export const VIEW = { width: 720, height: 1280 } as const;

export const LAYOUT = {
  promptY: 150,
  hudY: 48,
  fallTopY: 330,
  fallBottomY: 1040,
  cannonY: 1170,
  targetHeight: 110,
  targetPaddingX: 8,
  targetCornerRadius: 22,
  bulletRadius: 15,
  /** Bullets drawn at once; more than can be in flight with the fire rate in game.ts. */
  bulletPoolSize: 24,
  cannonWidth: 174,
  cannonHeight: 174,
  recoilPx: 8,
  recoilMs: 135,
  /** How much an option grows by the time it has taken all the hits it needs. */
  targetGrowMax: 0.25,
  hitPunchScale: 0.032,
  hitPunchMs: 125,
  crackWidth: 3,
  /** Distance of the two result lines (word and meaning) from the option's centre. */
  resultLineOffset: 25,
  /** Options that played no part fade so the player reads the ones that matter. */
  unrelatedAlpha: 0.88,
} as const;

/** The broken option's pieces; the negative depth keeps them behind the words. */
export const SHATTER = {
  columns: 5,
  rows: 2,
  spreadPx: 126,
  fallPx: 260,
  spinDeg: 80,
  rowSpinDeg: 25,
  ms: 650,
  depth: -1,
} as const;

export const HUD = {
  gap: 16,
  padding: 18,
  height: 72,
  radius: 22,
  pillWidth: 262,
  menuSize: 76,
  touchSize: 108,
  iconWidth: 34,
  iconLine: 5,
  iconSpacing: 13,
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
  background: 0xe3cb92,
  /** Multiplies the garden picture: full brightness is tiring, above all in the evening. */
  gardenTint: 0xd6cdb8,
  pill: 0xf0dfb8,
  menuIcon: 0x163709,
  target: 0xf6e0b4,
  targetCorrect: 0xbfe990,
  targetWrong: 0xffb899,
  cannon: 0xea7128,
  bullet: 0xffbd20,
  crack: 0x855029,
  text: '#163709',
  promptText: '#123507',
} as const;
