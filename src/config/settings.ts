/** Defaults; each is a key into content or a registry. */
export const DEFAULT_SETTINGS = {
  nativeLanguage: 'fa',
  fallbackLanguage: 'fa',
  /** Until the player picks another one. */
  targetLanguage: 'en',
  modeId: 'recall',
} as const;

export const STORAGE_NAMESPACE = 'vocab-shooter';

export const STORAGE_KEYS = {
  // Renamed when rounds got a fixed length: scores of the old endless game are not comparable.
  bestScore: 'bestRoundScore',
  /** Best scores of the games in the practice tab, by game id. */
  bestGames: { sprint: 'bestSprint', battle: 'bestBattle', defence: 'bestDefence', pairs: 'bestPairs', letters: 'bestLetters' },
  targetLanguage: 'targetLanguage',
  daily: 'daily',
  speed: 'speed',
  goal: 'goal',
  dailyMinutes: 'dailyMinutes',
  farm: 'farm',
  sound: 'sound',
  theme: 'theme',
  listening: 'listening',
  firing: 'firing',
  fireSide: 'fireSide',
  vibration: 'vibration',
  /** Games whose guide the player has seen. */
  guides: 'guides',
  /** Belongs to this device, so it is never part of a backup. */
  account: 'account',
} as const;

/** Word memory is kept per taught language, since item ids are only unique within one. */
export function wordMemoryKey(targetLanguage: string): string {
  return `words:${targetLanguage}`;
}

/** The level is kept per taught language too. English keeps the key it had when it was the only one. */
export function levelKey(targetLanguage: string): string {
  return targetLanguage === 'en' ? 'lastLevel' : `lastLevel:${targetLanguage}`;
}

/** Finished steps of the path, per taught language, since a new one starts with new words. */
export function pathKey(targetLanguage: string): string {
  return `path:${targetLanguage}`;
}

export const ANALYTICS_EVENTS = {
  gameStart: 'game_start',
  gameOver: 'game_over',
} as const;
