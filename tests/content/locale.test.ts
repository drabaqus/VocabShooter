import { describe, expect, it } from 'vitest';
import { createUiText, validateLocale } from '../../src/content/locale';
import { loadLocales } from '../../src/content/loadLocales';
import { bundledLocaleSources, bundledPackSources } from '../../src/content/bundled';
import { loadPacks } from '../../src/content/loadPacks';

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

  it('fills placeholders from the defaults, but what the caller gives wins', () => {
    const filled = createUiText(fa, en, { score: 'صفر' });
    expect(filled.t('score')).toBe('امتیاز: صفر');
    expect(filled.t('score', { score: 2 })).toBe('امتیاز: ۲');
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

  it('name every taught language', () => {
    const locales = loadLocales(bundledLocaleSources, () => undefined);
    const codes = new Set(loadPacks(bundledPackSources, () => undefined).map((pack) => pack.targetLanguage));
    for (const { strings } of locales.values()) {
      for (const code of codes) expect(strings).toHaveProperty([`language.${code}`]);
    }
  });
});
