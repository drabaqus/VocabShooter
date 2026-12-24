import type { LanguageCode, WordPack } from '../core/types';
import { WordLibrary } from './WordLibrary';

/** Languages with at least one playable level for this native language, in the order of the packs. */
export function taughtLanguages(packs: readonly WordPack[], native: LanguageCode, goalIds: readonly string[], baseGoalId: string, minWords: number): readonly LanguageCode[] {
  const codes = [...new Set(packs.map((pack) => pack.targetLanguage))].filter((code) => code !== native);
  return codes.filter((code) => new WordLibrary(packs.filter((pack) => pack.targetLanguage === code), native, goalIds, baseGoalId, minWords).levels.length > 0);
}
