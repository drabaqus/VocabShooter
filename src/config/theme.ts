/** 'auto' follows the phone. Order is the order in the settings. */
export const THEME_CHOICES = ['auto', 'day', 'night'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];
export const DEFAULT_THEME: ThemeChoice = 'auto';
export type ThemeId = Exclude<ThemeChoice, 'auto'>;

/** Colours the canvas draws with. The same themes for the DOM are in ui/theme.css; keep them close. */
export interface CanvasTheme {
  readonly background: string;
  readonly ground: number;
  readonly pill: number;
  readonly icon: number;
  readonly text: string;
  readonly prompt: string;
  /** Top light, face and lower edge of the answer boxes. */
  readonly target: readonly [string, string, string];
  readonly correct: readonly [string, string, string];
  readonly wrong: readonly [string, string, string];
  /** The right option when the player did not hit it; green is only for what they got right. */
  readonly answer: readonly [string, string, string];
  /** The options of a golden question. */
  readonly golden: readonly [string, string, string];
  readonly crack: string;
  readonly crackGlow: string;
}

/** The cannon's paint by number of strong hits (red, green, blue); null keeps the picture's orange. */
export const CANNON_SKINS: ReadonlyArray<readonly [number, number, number] | null> = [null, [52, 138, 214], [146, 88, 214], [44, 176, 112]];

export const CANVAS_THEMES: Readonly<Record<ThemeId, CanvasTheme>> = {
  day: {
    background: '#f7f1e6',
    ground: 0xe9deca,
    pill: 0xfffdf8,
    icon: 0x1f7a78,
    text: '#26332f',
    prompt: '#145553',
    target: ['#ffffff', '#fffdf8', '#cdbfa5'],
    correct: ['#eafaf0', '#bfe8cf', '#3f9468'],
    wrong: ['#fff1ec', '#f9cdbf', '#bb5a43'],
    answer: ['#eef7ff', '#c3e0fb', '#4a86bf'],
    golden: ['#fff7d6', '#ffe08a', '#c98f1e'],
    crack: '#7d6f58',
    crackGlow: '#ffffff',
  },
  night: {
    background: '#18213a',
    ground: 0x212b49,
    pill: 0x25304f,
    icon: 0xffb545,
    text: '#f2f4fb',
    prompt: '#ffcf85',
    target: ['#51629a', '#3a4875', '#232d4d'],
    correct: ['#58a87c', '#2f7a54', '#1a4a32'],
    wrong: ['#cc7564', '#994435', '#5f251b'],
    answer: ['#5f9ad6', '#2f6299', '#1a3b60'],
    golden: ['#d9a83f', '#94691a', '#523808'],
    crack: '#c9d2ee',
    crackGlow: '#18213a',
  },
};
