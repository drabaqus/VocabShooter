import { GUIDE_IDS } from '../config/guides';
import { LEARNING_RULES } from '../config/learning';
import { levelKey, pathKey, STORAGE_KEYS, STORAGE_NAMESPACE, wordMemoryKey } from '../config/settings';
import { CEFR_LEVELS, mergeDaily, mergeFarm, mergeWords, type LanguageCode } from '../core';
import { BackupService, type BackupData, type BackupField, type StorageService } from '../services';
import { readFarm } from '../services/readFarm';
import { readDaily, readWords } from '../services/readProgress';

const words = (key: string): BackupField => ({ key, merge: (a, b) => mergeWords(readWords(a, LEARNING_RULES), readWords(b, LEARNING_RULES)) });

/** The higher level: a new phone starts low only because it knows nothing yet. */
const level = (key: string): BackupField => ({
  key,
  merge: (a, b) => CEFR_LEVELS[Math.max(...[a, b].map((value) => CEFR_LEVELS.findIndex((known) => known === value)))],
});

const best = (key: string): BackupField => ({
  key,
  merge: (a, b) => Math.max(0, ...[a, b].filter((value): value is number => Number.isFinite(value))),
});

/** What the player chose on this device stays; the backup only fills what is still open. */
const choice = (key: string): BackupField => ({ key, merge: (a, b) => a ?? b });

/** Seen on one device is seen. */
const seen = (key: string): BackupField => ({
  key,
  merge: (a, b) => GUIDE_IDS.filter((id) => [a, b].some((ids) => Array.isArray(ids) && ids.includes(id))),
});

export interface Backup {
  create(): Promise<string>;
  read(content: string): BackupData | null;
  restore(data: BackupData, base?: BackupData): Promise<void>;
  clear(): Promise<void>;
  /** Words in all languages, to show the player what a file holds. */
  countWords(data: BackupData): number;
}

export function createBackup(storage: StorageService, languages: readonly LanguageCode[]): Backup {
  const { daily, farm, bestScore, bestGames, targetLanguage, goal, dailyMinutes, speed, sound, theme, listening, firing, fireSide, vibration, guides } = STORAGE_KEYS;
  const service = new BackupService(storage, STORAGE_NAMESPACE, [
    ...languages.flatMap((code) => [words(wordMemoryKey(code)), level(levelKey(code)), best(pathKey(code))]),
    { key: daily, merge: (a, b) => mergeDaily(readDaily(a, LEARNING_RULES), readDaily(b, LEARNING_RULES)) },
    { key: farm, merge: (a, b, base) => mergeFarm(readFarm(a), readFarm(b), base === undefined ? undefined : readFarm(base)) },
    ...[bestScore, ...Object.values(bestGames)].map(best),
    ...[targetLanguage, goal, dailyMinutes, speed, sound, theme, listening, firing, fireSide, vibration].map(choice),
    seen(guides),
  ]);
  return {
    create: () => service.create(),
    read: (content) => service.read(content),
    restore: (data, base) => service.restore(data, base),
    clear: () => service.clear(),
    countWords: (data) => languages.reduce((sum, code) => sum + Object.keys(readWords(data[wordMemoryKey(code)], LEARNING_RULES)).length, 0),
  };
}
