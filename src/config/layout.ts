/** Logical canvas size (portrait); Phaser scales it to fit the screen. */
export const VIEW = { width: 720, height: 1280 } as const;

export const LAYOUT = {
  promptY: 130,
  /** Leaves room for the present and the "I know it" button beside it. */
  promptMaxWidth: 450,
  captionY: 198,
  hudY: 48,
  fallTopY: 360,
  fallBottomY: 1040,
  cannonY: 1170,
  targetHeight: 110,
  targetPaddingX: 8,
  targetCornerRadius: 22,
  bulletRadius: 22,
  /** Bullets drawn at once; more than can be in flight with the fire rate in game.ts. */
  bulletPoolSize: 24,
  cannonWidth: 174,
  cannonHeight: 174,
  recoilPx: 16,
  recoilMs: 135,
  /** How much an option grows by the time it has taken all the hits it needs. */
  targetGrowMax: 0.25,
  hitPunchScale: 0.07,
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

export const BOSS = {
  width: 180,
  height: 150,
  /** Its centre above the centre of the options; they hide its feet. */
  aboveRow: 96,
  heartsX: 96,
  /** More health than this is written as a number. */
  maxHearts: 3,
  shieldRadius: 92,
  shieldLine: 7,
  depth: -1,
  appearMs: 450,
  flashMs: 110,
  shakePx: 34,
  shakeMs: 600,
  defeatMs: 700,
} as const;

/** The crows above the options and the plants they are after. */
export const CROWS = {
  width: 170,
  height: 110,
  aboveRow: 92,
  depth: -1,
  beatMs: 90,
  beatPx: 6,
  beatScale: 0.06,
  plantSize: 96,
  /** Pictures in the plant sheet: two young ones, then the flowers. */
  sheetColumns: 7,
  sheetRows: 2,
  firstFlower: 2,
  plantY: 1128,
  plantDepth: -3,
  grabAbove: 70,
  diveMs: 750,
  fleeX: 260,
  fleeY: 1300,
  fleeMs: 1000,
} as const;

/** The button under a word that is only heard. */
export const SKIP = {
  width: 470,
  height: 62,
  touchHeight: 92,
  offsetY: 14,
  line: 3,
} as const;

export const BANNER = {
  /** Distance from the options, so it never covers a word that is being read. */
  belowRow: 290,
  aboveRow: 240,
  /** Lowest place; when the options are further down it goes above them. */
  maxY: 1040,
  lineHeight: 72,
  maxWidth: 650,
  padX: 16,
  padY: 6,
  radius: 30,
  pillAlpha: 0.94,
  startScale: 0.6,
  popMs: 260,
  stayMs: 2400,
  fadeMs: 350,
} as const;

/** The present and its dots, beside the prompt, away from the cannon. */
export const METER = { x: 68, y: 138, depth: 0 } as const;

/** The button for a word the player knows well, on the other side of the prompt. */
export const KNOWN = { x: 650, y: 138, width: 112, height: 78, touchHeight: 104 } as const;

export const SPEED_BUTTON = { x: 406, width: 124, height: 72, touchHeight: 88, radius: 22, line: 3 } as const;

/** Dots between the cannon and the options, and the frame around the option that would be hit. */
export const AIM = { dots: 16, gapPx: 44, startY: 1064, dotRadius: 7, alpha: 0.5, weakAlpha: 0.18, depth: -3, framePx: 9, frameLine: 6 } as const;

/** Lies below the field, in the room that a smaller zoom leaves. */
export const FIRE_BAR = { zoom: 0.87, y: 1366, height: 156, margin: 24, radius: 44, pressedScale: 0.96, pressMs: 160 } as const;

/** How options tremble before they trade places. */
export const TREMBLE = { degrees: 5, beatMs: 45, tint: 0xffe08a } as const;

export const HUD = {
  gap: 16,
  padding: 18,
  height: 72,
  radius: 22,
  pillWidth: 214,
  /** Height of the ground the cannon stands on. */
  groundHeight: 96,
  menuSize: 76,
  touchSize: 108,
  iconHeight: 30,
  iconLine: 9,
  iconSpacing: 9,
} as const;

/** Width of an option before it is hit; leaves room to grow and still stay inside its lane. */
export function optionWidth(laneCount: number): number {
  return (VIEW.width / laneCount - LAYOUT.targetPaddingX * 2) / (1 + LAYOUT.targetGrowMax);
}

export const FONT = {
  family: 'Vazirmatn, Tahoma, sans-serif',
  promptSize: 72,
  captionSize: 38,
  bannerSize: 46,
  meterSize: 34,
  speedSize: 44,
  fireSize: 56,
  knownSize: 30,
  skipSize: 30,
  optionSize: 44,
  optionMinSize: 22,
  resultSize: 36,
  hudSize: 34,
} as const;

/** Colours that are the same in both themes; the rest are in theme.ts. */
export const COLORS = {
  cannon: 0xea7128,
  bullet: 0xffbd20,
  boss: 0x8d79c9,
  shield: 0x5bb4e5,
  crow: 0x4c5677,
  plant: 0x8bbe29,
} as const;
