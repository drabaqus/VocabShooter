/** 'auto' follows the phone. Order is the order in the settings. */
export const THEME_CHOICES = ['auto', 'day', 'night'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];
export const DEFAULT_THEME: ThemeChoice = 'auto';
export type ThemeId = Exclude<ThemeChoice, 'auto'>;

/** The paper of an answer box: its face, its outline and the coloured paper below it. */
export interface BoxColors {
  readonly face: string;
  readonly line: string;
  readonly edge: string;
}

/** Colours the canvas draws with. The same themes for the DOM are in ui/theme.css; keep them close. */
export interface CanvasTheme {
  /** The phone's own bars; the picture behind the game is in ui/styles.css. */
  readonly background: string;
  readonly pill: number;
  /** Coloured paper below labels, and the fire button. */
  readonly edge: number;
  /** Outlines and symbols. */
  readonly icon: number;
  readonly text: string;
  /** Titles and signs that lie on the background. */
  readonly prompt: string;
  /** The strip of paper with the word to look for. */
  readonly ribbon: { readonly face: number; readonly text: string };
  readonly fireText: string;
  readonly target: BoxColors;
  readonly correct: BoxColors;
  readonly wrong: BoxColors;
  /** The right option when the player did not hit it; green is only for what they got right. */
  readonly answer: BoxColors;
  /** The options of a golden question. */
  readonly golden: BoxColors;
  readonly crack: string;
  readonly crackGlow: string;
}

/** The barrel's paint by number of strong hits; null keeps the picture's navy. */
export const CANNON_SKINS: readonly (string | null)[] = [null, '#c9442f', '#7d56c2', '#2f8f63'];

export const CANVAS_THEMES: Readonly<Record<ThemeId, CanvasTheme>> = {
  day: {
    background: '#f9dcd3',
    pill: 0xfffaf4,
    edge: 0xe9a793,
    icon: 0x7a4a63,
    text: '#43283d',
    prompt: '#5b2c47',
    ribbon: { face: 0x7a4a63, text: '#fff7ec' },
    fireText: '#43283d',
    target: { face: '#fffaf4', line: '#7a4a63', edge: '#e9a793' },
    correct: { face: '#d5eab5', line: '#4d7a2b', edge: '#4d7a2b' },
    wrong: { face: '#fbd0c0', line: '#b23b27', edge: '#b23b27' },
    answer: { face: '#c9e3fb', line: '#2b66b3', edge: '#2b66b3' },
    golden: { face: '#fbe3a4', line: '#b36b0c', edge: '#c9442f' },
    crack: '#7d6f58',
    crackGlow: '#ffffff',
  },
  night: {
    background: '#66577f',
    pill: 0x74638e,
    edge: 0xd59aa0,
    icon: 0xf3d9cd,
    text: '#fff6ee',
    prompt: '#ffe6d8',
    ribbon: { face: 0x5b3a57, text: '#fff7ec' },
    fireText: '#43283d',
    target: { face: '#74638e', line: '#f3d9cd', edge: '#d59aa0' },
    correct: { face: '#3f7040', line: '#b7e08f', edge: '#2b4d2c' },
    wrong: { face: '#8f3d30', line: '#ffb3a0', edge: '#5f251b' },
    answer: { face: '#2f6299', line: '#a9d4ff', edge: '#1a3b60' },
    golden: { face: '#a67c3c', line: '#ffe08a', edge: '#c9442f' },
    crack: '#dfe5f7',
    crackGlow: '#66577f',
  },
};
