export type TextDirection = 'ltr' | 'rtl';

/** Hebrew, Arabic, Syriac, Thaana, NKo and Arabic presentation forms. */
const RTL_CHAR = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/;

/** Direction of the first strong character; lets any word render correctly without a language table. */
export function detectDirection(text: string): TextDirection {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LTR_CHAR.test(ch)) return 'ltr';
  }
  return 'ltr';
}

/** What the UI needs from a locale. Built by the content layer. */
export interface UiText {
  readonly lang: string;
  readonly dir: TextDirection;
  t(key: string, params?: Readonly<Record<string, string | number>>): string;
}
