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
  readonly prompt: string;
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
    background: '#a1c9e6',
    pill: 0xfdf5e3,
    edge: 0xf0b02c,
    icon: 0x2b4590,
    text: '#22305e',
    prompt: '#1d2c63',
    fireText: '#22305e',
    target: { face: '#fdf5e3', line: '#2b4590', edge: '#f0b02c' },
    correct: { face: '#d5eab5', line: '#4d7a2b', edge: '#4d7a2b' },
    wrong: { face: '#fbd0c0', line: '#b23b27', edge: '#b23b27' },
    answer: { face: '#c9e3fb', line: '#2b66b3', edge: '#2b66b3' },
    golden: { face: '#ffdf80', line: '#b36b0c', edge: '#c9442f' },
    crack: '#7d6f58',
    crackGlow: '#ffffff',
  },
  night: {
    background: '#17234a',
    pill: 0x26356a,
    edge: 0xc98f1e,
    icon: 0xf3d9a0,
    text: '#f8f0dd',
    prompt: '#ffe3a6',
    fireText: '#22305e',
    target: { face: '#2f4180', line: '#f3d9a0', edge: '#c98f1e' },
    correct: { face: '#3f7040', line: '#b7e08f', edge: '#2b4d2c' },
    wrong: { face: '#8f3d30', line: '#ffb3a0', edge: '#5f251b' },
    answer: { face: '#2f6299', line: '#a9d4ff', edge: '#1a3b60' },
    golden: { face: '#94691a', line: '#ffe08a', edge: '#c9442f' },
    crack: '#dfe5f7',
    crackGlow: '#17234a',
  },
};
