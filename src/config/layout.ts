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
  targetPaddingX: 14,
  targetCornerRadius: 22,
  bulletRadius: 12,
  bulletFlightMs: 120,
  laneDividerWidth: 2,
} as const;

export const FONT = {
  family: 'Vazirmatn, Tahoma, sans-serif',
  promptSize: 72,
  optionSize: 44,
  optionMinSize: 22,
  hudSize: 34,
} as const;

export const COLORS = {
  background: 0x14182b,
  lane: 0x1c2240,
  laneDivider: 0x2c3560,
  target: 0x2f6fde,
  targetCorrect: 0x2fbf71,
  targetWrong: 0xe0475b,
  cannon: 0xf2c14e,
  bullet: 0xfff3c4,
  text: '#ffffff',
  promptText: '#f2c14e',
} as const;
