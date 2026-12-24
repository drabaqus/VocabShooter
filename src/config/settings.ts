/** Defaults until there is a settings screen; each is a key into content or a registry. */
export const DEFAULT_SETTINGS = {
  nativeLanguage: 'fa',
  fallbackLanguage: 'fa',
  targetLanguage: 'en',
  modeId: 'recall',
} as const;

export const STORAGE_NAMESPACE = 'vocab-shooter';

export const STORAGE_KEYS = {
  lastLevel: 'lastLevel',
  bestScore: 'bestScore',
  daily: 'daily',
} as const;

/** Word memory is kept per taught language, since item ids are only unique within one. */
export function wordMemoryKey(targetLanguage: string): string {
  return `words:${targetLanguage}`;
}

export const ANALYTICS_EVENTS = {
  gameStart: 'game_start',
  gameOver: 'game_over',
} as const;

export const SOUNDS = {
  shoot: 'shoot',
  correct: 'correct',
  wrong: 'wrong',
} as const;
