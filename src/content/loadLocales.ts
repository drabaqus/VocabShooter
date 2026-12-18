import type { ContentLogger } from './loadPacks';
import { validateLocale, type Locale } from './locale';

/** Raw locale JSON → map of lang → Locale. Invalid files are logged and skipped. */
export function loadLocales(sources: Readonly<Record<string, unknown>>, log: ContentLogger): Map<string, Locale> {
  const locales = new Map<string, Locale>();
  for (const [source, raw] of Object.entries(sources)) {
    const { locale, issues } = validateLocale(raw);
    for (const issue of issues) log(`[content] ${source}: ${issue}`);
    if (locale !== null) locales.set(locale.lang, locale);
  }
  return locales;
}
