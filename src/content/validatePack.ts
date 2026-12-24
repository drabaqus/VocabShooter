import { CEFR_LEVELS, type CefrLevel, type WordItem, type WordPack } from '../core/types';
import { isNonEmptyString, isObject, isStringArray, type Json } from './guards';

export interface PackValidation {
  readonly pack: WordPack | null;
  readonly issues: readonly string[];
}

function isCefrLevel(value: unknown): value is CefrLevel {
  return typeof value === 'string' && (CEFR_LEVELS as readonly string[]).includes(value);
}

function readItem(raw: unknown, index: number, issues: string[]): WordItem | null {
  const where = `items[${index}]`;
  if (!isObject(raw)) return fail(issues, `${where}: not an object`);
  const { id, target, translations, distractorHints } = raw;
  if (!isNonEmptyString(id)) return fail(issues, `${where}: missing id`);
  if (!isObject(target) || !isNonEmptyString(target['text'])) return fail(issues, `${where} (${id}): missing target.text`);
  if (!isObject(translations)) return fail(issues, `${where} (${id}): missing translations`);

  const cleanTranslations: Record<string, string> = {};
  for (const [lang, text] of Object.entries(translations)) {
    if (isNonEmptyString(text)) cleanTranslations[lang] = text.trim();
    else issues.push(`${where} (${id}): translation "${lang}" is not text, ignored`);
  }
  const pos = target['pos'];
  const spoken = target['spoken'];
  return {
    id,
    target: { text: target['text'].trim(), ...(isNonEmptyString(pos) ? { pos } : {}), ...(isNonEmptyString(spoken) ? { spoken: spoken.trim() } : {}) },
    translations: cleanTranslations,
    ...(isStringArray(distractorHints) ? { distractorHints } : {}),
  };
}

function fail(issues: string[], message: string): null {
  issues.push(message);
  return null;
}

/**
 * Checks an already-migrated pack. Bad items are skipped and reported; only a broken
 * header rejects the whole pack. Unknown fields are ignored so newer optional data is safe.
 */
export function validatePack(raw: Json): PackValidation {
  const issues: string[] = [];
  const { schemaVersion, id, targetLanguage, level, topics, items } = raw;
  if (typeof schemaVersion !== 'number') issues.push('missing schemaVersion');
  if (!isNonEmptyString(id)) issues.push('missing id');
  if (!isNonEmptyString(targetLanguage)) issues.push('missing targetLanguage');
  if (!isCefrLevel(level)) issues.push(`invalid level "${String(level)}"`);
  if (!Array.isArray(items)) issues.push('items is not an array');
  if (issues.length > 0 || typeof schemaVersion !== 'number' || !isNonEmptyString(id)
    || !isNonEmptyString(targetLanguage) || !isCefrLevel(level) || !Array.isArray(items)) {
    return { pack: null, issues };
  }

  const seen = new Set<string>();
  const cleanItems: WordItem[] = [];
  items.forEach((rawItem: unknown, i: number) => {
    const item = readItem(rawItem, i, issues);
    if (item === null) return;
    if (seen.has(item.id)) {
      issues.push(`items[${i}]: duplicate id "${item.id}", skipped`);
      return;
    }
    seen.add(item.id);
    cleanItems.push(item);
  });

  return {
    pack: { schemaVersion, id, targetLanguage, level, topics: isStringArray(topics) ? topics : [], items: cleanItems },
    issues,
  };
}
