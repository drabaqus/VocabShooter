import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import './ui/styles.css';

import { CEFR_LEVELS, createSeededRng, getGameMode, GameSession, playableItems, type CefrLevel, type WordItem } from './core';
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
import { DEFAULT_SPEED, GAME_RULES, GAME_SPEEDS, rulesForSpeed } from './config/game';
import { LEARNING_RULES } from './config/learning';
import { FONT } from './config/layout';
import { ANALYTICS_EVENTS, DEFAULT_SETTINGS, STORAGE_KEYS, STORAGE_NAMESPACE, wordMemoryKey } from './config/settings';
import { createBrowserBackStack } from './ui/BackStack';
import { createGame } from './ui/createGame';
import { Menu } from './ui/menu';
import { LEVEL_PAGE_ID, menuPages, type PageContext, type WordInfo } from './ui/pages';
import { SideMenu } from './ui/SideMenu';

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

  const menu = new Menu(host, text, () => sideMenu.open());
  const packs = loadPacks(bundledPackSources, log)
    .filter((pack) => pack.targetLanguage === DEFAULT_SETTINGS.targetLanguage);
  const itemsFor = (level: CefrLevel) =>
    playableItems(packs.filter((pack) => pack.level === level).flatMap((pack) => pack.items), text.lang);
  // A level is only offered when it has enough words to fill the lanes.
  const levels = CEFR_LEVELS.filter((level) => itemsFor(level).length >= GAME_RULES.laneCount);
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
  const savedSpeed = await storage.load<unknown>(STORAGE_KEYS.speed);
  let speed = GAME_SPEEDS.find((value) => value === savedSpeed) ?? DEFAULT_SPEED;
  let best = (await storage.load<number>(STORAGE_KEYS.bestScore)) ?? 0;

  const progress = new ProgressService(storage, systemClock, LEARNING_RULES, {
    words: wordMemoryKey(DEFAULT_SETTINGS.targetLanguage),
    daily: STORAGE_KEYS.daily,
  });
  await progress.load();
  const levelProgress = (level: CefrLevel) => progress.summary(itemsFor(level).map((item) => item.id));
  const answerOf = (item: WordItem) => item.translations[text.lang] ?? '';
  const missedIds = new Set<string>();
  const backStack = createBrowserBackStack();
  let isPlaying = false;

  const game = createGame(host, {
    text,
    audio,
    laneCount: GAME_RULES.laneCount,
    wordsPerRound: GAME_RULES.wordsPerRound,
    createSession: () => {
      missedIds.clear();
      const rules = rulesForSpeed(speed);
      return new GameSession(mode, { items: itemsFor(selected), nativeLanguage: text.lang, rules, rng, learning: progress });
    },
    onMenu: leaveGame,
    onAnswer: (itemId, correct) => {
      if (!correct) missedIds.add(itemId);
      void progress.recordAnswer(itemId, correct);
    },
    onGameOver: (score, correct, answered) => {
      analytics.track(ANALYTICS_EVENTS.gameOver, { score, correct, answered, mode: mode.id });
      const isNewBest = score > best;
      if (isNewBest) {
        best = score;
        void storage.save(STORAGE_KEYS.bestScore, best);
      }
      const missed = itemsFor(selected)
        .filter((item) => missedIds.has(item.id))
        .map((item) => ({ prompt: item.target.text, answer: answerOf(item) }));
      const result = { score, correct, answered, bestScore: best, isNewBest, progress: levelProgress(selected), missed };
      showHome = () => menu.showGameOver(result, play, () => sideMenu.openPage(LEVEL_PAGE_ID));
      isPlaying = false;
      // Drops the game's history entry, so back leads from the result to the start screen.
      backStack.back(showHome);
    },
  });

  const showStart = (): void => {
    showHome = showStart;
    menu.showStart(selected, levelProgress(selected), !progress.hasAnswers(), play);
  };
  const showPause = (): void => {
    showHome = showPause;
    menu.showPause(resume, () => backStack.back());
  };
  let showHome = showStart;

  const pages: PageContext = {
    text,
    currentLevel: () => selected,
    bestScore: () => best,
    levels: () => CEFR_LEVELS.map((level) => ({ level, progress: levels.includes(level) ? levelProgress(level) : null })),
    words: () => levels.flatMap(itemsFor).flatMap((item): WordInfo[] => {
      const status = progress.status(item.id);
      const record = progress.record(item.id);
      if (status === undefined || record === undefined) return [];
      return [{ prompt: item.target.text, answer: answerOf(item), status, correct: record.correct, wrong: record.lapses }];
    }),
    speed: () => speed,
    setSpeed: (value) => {
      speed = value;
      void storage.save(STORAGE_KEYS.speed, value);
    },
    playLevel: (level) => {
      selected = level;
      void storage.save(STORAGE_KEYS.lastLevel, level);
      sideMenu.release();
      play();
    },
  };
  const sideMenu = new SideMenu(menu, menuPages, pages, backStack, () => showHome());

  // The phone's back button leads from the game to the pause screen, then to the start screen.
  function enterGame(): void {
    menu.hide();
    isPlaying = true;
    backStack.assign(showStart, () => {
      isPlaying = false;
      game.pause();
      showPause();
    });
  }

  function leaveGame(): void {
    if (!isPlaying) return;
    isPlaying = false;
    game.pause();
    backStack.back();
  }

  function resume(): void {
    enterGame();
    game.resume();
  }

  function play(): void {
    enterGame();
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: mode?.id ?? '' });
    game.play();
  }

  // A call or another app must not cost the player a word.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leaveGame();
  });

  showStart();
}

void main();
