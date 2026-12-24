import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../config/settings';
import type { LanguageCode } from '../core';
import type { StorageService } from '../services';

export interface LanguageChoice {
  readonly options: readonly LanguageCode[];
  readonly current: LanguageCode;
  /** False until the player picked one; then the default is used. */
  readonly isChosen: boolean;
  /** Saves the choice. Another language starts the app again, because everything is built for one. */
  choose(code: LanguageCode): Promise<void>;
}

export async function loadLanguageChoice(storage: StorageService, options: readonly LanguageCode[], restart: () => void): Promise<LanguageChoice> {
  const saved = await storage.load<unknown>(STORAGE_KEYS.targetLanguage);
  const chosen = options.find((code) => code === saved);
  const fallback = options.find((code) => code === DEFAULT_SETTINGS.targetLanguage) ?? options[0] ?? DEFAULT_SETTINGS.targetLanguage;
  const current = chosen ?? fallback;
  return {
    options,
    current,
    isChosen: chosen !== undefined,
    choose: async (code) => {
      await storage.save(STORAGE_KEYS.targetLanguage, code);
      if (code !== current) restart();
    },
  };
}
