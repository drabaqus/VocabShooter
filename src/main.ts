import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import './ui/styles.css';

import { createSeededRng, getGameMode, GameSession, type ModeContext } from './core';
import { bundledLocaleSources, bundledPackSources } from './content/bundled';
import { createUiText, loadLocales, loadPacks } from './content';
import {
  LocalStorageService,
  NoopAnalyticsService,
  NoopAudioService,
  type AnalyticsService,
  type AudioService,
  type StorageService,
} from './services';
import { GAME_RULES } from './config/game';
import { FONT } from './config/layout';
import { ANALYTICS_EVENTS, DEFAULT_SETTINGS, STORAGE_KEYS, STORAGE_NAMESPACE } from './config/settings';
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
  const items = loadPacks(bundledPackSources, log)
    .filter((p) => p.targetLanguage === DEFAULT_SETTINGS.targetLanguage && p.level === DEFAULT_SETTINGS.level)
    .flatMap((p) => p.items);
  const mode = getGameMode(DEFAULT_SETTINGS.modeId);
  if (mode === undefined || items.length < GAME_RULES.laneCount) {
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
  const ctx: ModeContext = { items, nativeLanguage: locale.lang, rules: GAME_RULES, rng: createSeededRng(seed) };
  let best = (await storage.load<number>(STORAGE_KEYS.bestScore)) ?? 0;

  const game = createGame(host, {
    text,
    audio,
    laneCount: GAME_RULES.laneCount,
    hitsToSelect: GAME_RULES.hitsToSelect,
    createSession: () => new GameSession(mode, ctx),
    onGameOver: (score, answered) => {
      analytics.track(ANALYTICS_EVENTS.gameOver, { score, answered, mode: mode.id });
      const isNewBest = score > best;
      if (isNewBest) {
        best = score;
        void storage.save(STORAGE_KEYS.bestScore, best);
      }
      menu.showGameOver(score, best, isNewBest, play);
    },
  });

  function play(): void {
    menu.hide();
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: mode?.id ?? '' });
    game.play();
  }

  menu.showStart(best, play);
}

void main();
