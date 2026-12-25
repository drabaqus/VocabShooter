import { isNonEmptyString, isObject } from './guards';

/** What the things on the farm are called in a taught language, by their id. Unknown or broken files give no names. */
export function thingNames(sources: Readonly<Record<string, unknown>>, targetLanguage: string): ReadonlyMap<string, string> {
  const file = Object.values(sources).find((raw) => isObject(raw) && raw['targetLanguage'] === targetLanguage);
  const words = isObject(file) && isObject(file['words']) ? file['words'] : {};
  return new Map(Object.entries(words).flatMap(([id, name]) => (isNonEmptyString(name) ? [[id, name] as const] : [])));
}
