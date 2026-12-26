/** Logical canvas size (portrait); Phaser scales it to fit the screen. */
export const VIEW = { width: 720, height: 1280 } as const;

export const LAYOUT = {
  promptY: 146,
  /** Leaves room for the present and the "I know it" button beside it. */
  promptMaxWidth: 366,
  captionY: 218,
  hudY: 48,
  fallTopY: 360,
  fallBottomY: 1040,
  /** Where shots start, hidden inside the barrel. */
  cannonY: 1170,
  targetHeight: 110,
  /** Middle of the face, which ends above the lower edge. */
  targetLabelY: -5,
  targetPaddingX: 8,
  targetCornerRadius: 22,
  /** Outline of an option, and the coloured paper that shows below it. */
  targetLine: 4,
  targetEdge: 9,
  /** Drawn instead of a prompt that is only an icon. */
  promptIconSize: 82,
  bulletRadius: 22,
  /** Bullets drawn at once; more than can be in flight with the fire rate in game.ts. */
  bulletPoolSize: 24,
  /** How much an option grows by the time it has taken all the hits it needs. */
  targetGrowMax: 0.25,
  hitPunchScale: 0.07,
  hitPunchMs: 125,
  crackWidth: 3,
  /** Distance of the two result lines (word and meaning) from the option's centre. */
  resultLineOffset: 23,
  /** Options that played no part fade so the player reads the ones that matter. */
  unrelatedAlpha: 0.88,
} as const;

/** The parts of the sunflower cannon. */
export const CANNON = {
  barrelY: 1106,
  barrelWidth: 74,
  barrelHeight: 125,
  headY: 1190,
  petalsWidth: 158,
  faceWidth: 98,
  /** Lower edge of the leaves. */
  leavesY: 1277,
  leavesWidth: 178,
  /** Flatter than the picture, so they leave the mouth free. */
  leavesHeight: 0.72,
  depth: -2,
  recoilPx: 18,
  recoilMs: 150,
  swayDeg: 5,
  swayMs: 1500,
  breath: 1.07,
} as const;

/** The butterflies that carry the options; distances are from the option's centre. */
export const BUTTERFLY = {
  y: -88,
  bodyWidth: 54,
  wingWidth: 74,
  /** How far the wings are fixed from the middle, and at which share of their height. */
  wingX: 6,
  wingPivot: 0.6,
  beatMs: 130,
  fleeBeatMs: 45,
  /** Share of their width the wings lose when folded. */
  fold: 0.38,
  bobPx: 2,
  fleeX: 130,
  fleeY: 420,
  fleeDeg: 24,
  fleeMs: 900,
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
  heartsX: 104,
  iconSize: 44,
  iconGap: 8,
  bladesWidth: 136,
  /** Hub of the turning part, from the boss's centre. */
  bladesY: -30,
  turnMs: 5200,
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
  aboveRow: 102,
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
  startScale: 0.6,
  popMs: 260,
  stayMs: 2400,
  fadeMs: 350,
} as const;

/** The strip of paper with cut ends that holds the prompt; it is as wide as the word needs. */
export const RIBBON = { height: 90, notch: 24, padding: 42, minWidth: 280, shadowY: 7, shadowAlpha: 0.28 } as const;

/** The present and its dots, beside the prompt, away from the cannon. */
export const METER = {
  x: 68, y: 166, depth: 0, boxWidth: 66, lidWidth: 78, lidY: -39, dotsY: 46,
  powerY: -8, powerSize: 82, openPx: 24, openDeg: -24, joltScale: 1.25, moveMs: 320,
} as const;

/** The button for a word the player knows well, on the other side of the prompt. */
export const KNOWN = { x: 650, y: 138, width: 112, height: 78, touchHeight: 104 } as const;

export const SPEED_BUTTON = { x: 406, width: 124, height: 68, touchHeight: 88, radius: 22, iconSize: 58 } as const;

/** Dots between the cannon and the options, and the frame around the option that would be hit. */
export const AIM = { dots: 16, gapPx: 44, startY: 1030, dotRadius: 7, alpha: 0.5, weakAlpha: 0.18, depth: -3, framePx: 9, frameLine: 6 } as const;

/** The room for the two buttons, below the field. A thumb that lands up to `reach` above it still counts. */
export const CONTROL_PANEL = { height: 280, margin: 26, gap: 64, reach: 250 } as const;

export const FIRE_BUTTON = { radius: 116, ring: 18, lift: 11, pressedScale: 0.95, releaseMs: 90 } as const;

/** `edge` is how close to the side of the field the cannon can be steered, in lanes. */
export const STEER_BAR = { height: 148, knobRadius: 60, inset: 14, edge: 0.3, grips: 3, gripGap: 18, gripHeight: 40 } as const;

/** How options tremble before they trade places. */
export const TREMBLE = { degrees: 5, beatMs: 45, tint: 0xffe08a } as const;

export const HUD = {
  gap: 16,
  padding: 18,
  height: 68,
  radius: 22,
  /** Outline of buttons and labels, and the coloured paper below them. */
  line: 4,
  edge: 6,
  pillWidth: 214,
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

const FONT_FACE = '"Baloo Bhaijaan 2 Variable"';

export const FONT = {
  /** The same as in ui/styles.css. */
  face: FONT_FACE,
  family: `${FONT_FACE}, Tahoma, sans-serif`,
  promptSize: 62,
  captionSize: 38,
  bannerSize: 46,
  meterSize: 34,
  fireSize: 56,
  knownSize: 30,
  skipSize: 30,
  optionSize: 44,
  optionMinSize: 22,
  resultSize: 36,
  hudSize: 34,
} as const;

/** Colours that are the same in both themes; the rest are in theme.ts. */
export const COLORS = { shield: 0x5bb4e5 } as const;
