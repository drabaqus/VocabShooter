import { describe, expect, it } from 'vitest';
import { createUiText, validateLocale } from '../../src/content/locale';
import { loadLocales } from '../../src/content/loadLocales';
import { bundledLocaleSources } from '../../src/content/bundled';

const fa = { lang: 'fa', name: 'فارسی', dir: 'rtl' as const, strings: { score: 'امتیاز: {score}', hi: 'سلام' } };
const en = { lang: 'en', name: 'English', dir: 'ltr' as const, strings: { only: 'only in en' } };

describe('validateLocale', () => {
  it('accepts a valid locale', () => {
    expect(validateLocale(fa).locale).toEqual(fa);
  });

  it('rejects a bad direction or missing strings', () => {
    expect(validateLocale({ ...fa, dir: 'up' }).locale).toBeNull();
    expect(validateLocale({ lang: 'fa', dir: 'rtl' }).locale).toBeNull();
  });
});

describe('createUiText', () => {
  const text = createUiText(fa, en);

  it('formats numbers for the locale', () => {
    expect(text.t('score', { score: 120 })).toBe('امتیاز: ۱۲۰');
  });

  it('falls back, then shows the key', () => {
    expect(text.t('only')).toBe('only in en');
    expect(text.t('missing.key')).toBe('missing.key');
  });

  it('keeps unknown placeholders', () => {
    expect(text.t('score')).toBe('امتیاز: {score}');
  });
});

describe('bundled locales', () => {
  it('load without issues and include Persian as RTL', () => {
    const log: string[] = [];
    const locales = loadLocales(bundledLocaleSources, (m) => log.push(m));
    expect(log).toEqual([]);
    expect(locales.get('fa')?.dir).toBe('rtl');
  });
});
