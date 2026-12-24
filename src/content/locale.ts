import type { TextDirection, UiText } from '../core/text';
import { isNonEmptyString, isObject } from './guards';

export interface Locale {
  readonly lang: string;
  readonly name: string;
  readonly dir: TextDirection;
  readonly strings: Readonly<Record<string, string>>;
}

export function validateLocale(raw: unknown): { locale: Locale | null; issues: string[] } {
  const issues: string[] = [];
  if (!isObject(raw)) return { locale: null, issues: ['locale is not an object'] };
  const { lang, name, dir, strings } = raw;
  if (!isNonEmptyString(lang)) issues.push('missing lang');
  if (dir !== 'ltr' && dir !== 'rtl') issues.push('dir must be "ltr" or "rtl"');
  if (!isObject(strings)) issues.push('missing strings');
  if (!isNonEmptyString(lang) || (dir !== 'ltr' && dir !== 'rtl') || !isObject(strings)) {
    return { locale: null, issues };
  }
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(strings)) {
    if (typeof value === 'string') clean[key] = value;
    else issues.push(`string "${key}" is not text, ignored`);
  }
  return { locale: { lang, name: isNonEmptyString(name) ? name : lang, dir, strings: clean }, issues };
}

/**
 * Builds the UI's text lookup. "{name}" placeholders are filled from params; numbers are
 * formatted for the locale (Persian digits in fa). Missing keys fall back, then show the key.
 * `defaults` fill placeholders that mean the same everywhere, such as the taught language.
 */
export function createUiText(locale: Locale, fallback?: Locale, defaults?: Readonly<Record<string, string>>): UiText {
  const numbers = new Intl.NumberFormat(locale.lang);
  return {
    lang: locale.lang,
    dir: locale.dir,
    t(key, params) {
      const template = locale.strings[key] ?? fallback?.strings[key] ?? key;
      if (params === undefined && defaults === undefined) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = params?.[name] ?? defaults?.[name];
        if (value === undefined) return match;
        return typeof value === 'number' ? numbers.format(value) : value;
      });
    },
  };
}
