import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import './ui/styles.css';

import { CEFR_LEVELS, createSeededRng, getGameMode, GameSession, playableItems, type CefrLevel } from './core';
import { bundledLocaleSources, bundledPackSources } from './content/bundled';
import { createUiText, loadLocales, loadPacks } from './content';
import {
  LocalStorageService,
  NoopAnalyticsService,
  NoopAudioService,
  ProgressService,
  systemClock,
  type AnalyticsService,
  type AudioService,
  type StorageService,
} from './services';
import { GAME_RULES } from './config/game';
import { LEARNING_RULES } from './config/learning';
import { FONT } from './config/layout';
import { ANALYTICS_EVENTS, DEFAULT_SETTINGS, STORAGE_KEYS, STORAGE_NAMESPACE, wordMemoryKey } from './config/settings';
import { createGame } from './ui/createGame';
import { Menu } from './ui/menu';

/** Wiring only: pick implementations, load content, hand everything to the UI. */
async function main(): Promise<void> {
  const host = document.getElementById('app');
  if (host === null) return;
  const log = (message: string): void => console.warn(message);

  const locales = loadLocales(bundledLocaleSources, log);
  const locale = locales.get(DEFAULT_SETTINGS.nativeLanguage) ?? locales.values().next().value;
  if (locale === undefined) throw new Error('No valid locale bundled');
  const text = createUiText(locale, locales.get(DEFAULT_SETTINGS.fallbackLanguage));
  document.documentElement.lang = text.lang;
  document.documentElement.dir = text.dir;
  document.title = text.t('app.title');

  const menu = new Menu(host, text);
  const packs = loadPacks(bundledPackSources, log)
    .filter((pack) => pack.targetLanguage === DEFAULT_SETTINGS.targetLanguage);
  const levels = CEFR_LEVELS.filter((level) => packs.some((pack) => pack.level === level));
  const firstLevel = levels[0];
  const mode = getGameMode(DEFAULT_SETTINGS.modeId);
  if (mode === undefined || firstLevel === undefined) {
    menu.showError('error.noContent');
    return;
  }

  const storage: StorageService = new LocalStorageService(STORAGE_NAMESPACE);
  const analytics: AnalyticsService = new NoopAnalyticsService();
  const audio: AudioService = new NoopAudioService();
  // Canvas text does not wait for web fonts; load both scripts before the first frame.
  await Promise.all([
    document.fonts.load(`400 ${FONT.optionSize}px Vazirmatn`, 'سیب apple'),
    document.fonts.load(`700 ${FONT.promptSize}px Vazirmatn`, 'سیب apple'),
  ]).catch(() => undefined);

  const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
  const rng = createSeededRng(seed);
  const saved = await storage.load<unknown>(STORAGE_KEYS.lastLevel);
  let selected = levels.find((level) => level === saved) ?? firstLevel;
  const itemsFor = (level: CefrLevel) => packs.filter((pack) => pack.level === level).flatMap((pack) => pack.items);
  let items = itemsFor(selected);
  let best = (await storage.load<number>(STORAGE_KEYS.bestScore)) ?? 0;

  const progress = new ProgressService(storage, systemClock, LEARNING_RULES, {
    words: wordMemoryKey(DEFAULT_SETTINGS.targetLanguage),
    daily: STORAGE_KEYS.daily,
  });
  await progress.load();
  const levelProgress = () => progress.summary(playableItems(items, text.lang).map((item) => item.id));
  const missedIds = new Set<string>();

  const game = createGame(host, {
    text,
    audio,
    laneCount: GAME_RULES.laneCount,
    hitsToSelect: GAME_RULES.hitsToSelect,
    createSession: () => {
      missedIds.clear();
      return new GameSession(mode, { items, nativeLanguage: locale.lang, rules: GAME_RULES, rng, learning: progress });
    },
    onAnswer: (itemId, correct) => {
      if (!correct) missedIds.add(itemId);
      void progress.recordAnswer(itemId, correct);
    },
    onGameOver: (score, answered) => {
      analytics.track(ANALYTICS_EVENTS.gameOver, { score, answered, mode: mode.id });
      const isNewBest = score > best;
      if (isNewBest) {
        best = score;
        void storage.save(STORAGE_KEYS.bestScore, best);
      }
      const missed = items
        .filter((item) => missedIds.has(item.id))
        .map((item) => ({ prompt: item.target.text, answer: item.translations[locale.lang] ?? '' }));
      menu.showGameOver(score, best, isNewBest, levelProgress(), missed, play, changeLevel);
    },
  });

  const changeLevel = levels.length > 1 ? showStart : undefined;

  function showStart(): void {
    menu.showStart(best, levelProgress(), levels, selected, (level) => {
      selected = level;
      items = itemsFor(level);
      void storage.save(STORAGE_KEYS.lastLevel, level);
      showStart(); // Word counts belong to the chosen level.
    }, play);
  }

  function play(): void {
    if (playableItems(items, text.lang).length < GAME_RULES.laneCount) {
      menu.showError('error.noContent', changeLevel);
      return;
    }
    menu.hide();
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: mode?.id ?? '' });
    game.play();
  }

  showStart();
}

void main();
