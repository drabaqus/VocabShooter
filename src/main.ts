import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/700.css';
import './ui/styles.css';

import { CEFR_LEVELS, createPlacementMode, createSeededRng, getGameMode, GameSession, placedLevel, type CefrLevel, type WordItem } from './core';
import { bundledLocaleSources, bundledPackSources } from './content/bundled';
import { createUiText, loadLocales, loadPacks, WordLibrary } from './content';
import {
  LocalStorageService,
  NoopAnalyticsService,
  NoopAudioService,
  oneOf,
  PreferencesService,
  ProgressService,
  systemClock,
  type AnalyticsService,
  type AudioService,
  type StorageService,
} from './services';
import { DEFAULT_SPEED, GAME_RULES, GAME_SPEEDS, rulesForSpeed } from './config/game';
import { BASE_GOAL, DAILY_MINUTES, DAILY_PLANS, GOAL_IDS, GOAL_WORD_SHARE, PLACEMENT, type DailyMinutes, type GoalId } from './config/goals';
import { LEARNING_RULES } from './config/learning';
import { FONT } from './config/layout';
import { ANALYTICS_EVENTS, DEFAULT_SETTINGS, STORAGE_KEYS, STORAGE_NAMESPACE, wordMemoryKey } from './config/settings';
import { createBrowserBackStack } from './ui/BackStack';
import { createGame } from './ui/createGame';
import { GameFlow } from './ui/GameFlow';
import { Menu } from './ui/menu';
import { Onboarding, type LearningPlan } from './ui/Onboarding';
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
  const library = new WordLibrary(packs, text.lang, GOAL_IDS, GAME_RULES.laneCount);
  const { levels } = library;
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
  const prefs = new PreferencesService(storage, {
    level: oneOf(STORAGE_KEYS.lastLevel, levels, firstLevel),
    speed: oneOf(STORAGE_KEYS.speed, GAME_SPEEDS, DEFAULT_SPEED),
    goal: oneOf<GoalId | null>(STORAGE_KEYS.goal, GOAL_IDS, null),
    minutes: oneOf<DailyMinutes | null>(STORAGE_KEYS.dailyMinutes, DAILY_MINUTES, null),
    best: { key: STORAGE_KEYS.bestScore, fallback: 0, isValid: (value): value is number => Number.isFinite(value) },
  });
  await prefs.load();

  const progress = new ProgressService(storage, systemClock, LEARNING_RULES, {
    words: wordMemoryKey(DEFAULT_SETTINGS.targetLanguage),
    daily: STORAGE_KEYS.daily,
  });
  await progress.load();
  const applyDailyPlan = (): void => {
    const minutes = prefs.get('minutes');
    if (minutes !== null) progress.setDailyPlan(DAILY_PLANS[minutes]);
  };
  applyDailyPlan();

  const goal = (): GoalId => prefs.get('goal') ?? BASE_GOAL;
  const levelProgress = (level: CefrLevel) => progress.summary(library.words(level, goal()).map((item) => item.id));
  const answerOf = (item: WordItem) => item.translations[text.lang] ?? '';
  const goalName = () => text.t(`goal.${goal()}`);
  const missedIds = new Set<string>();
  const backStack = createBrowserBackStack();
  /** Answers of the running placement test; null during normal play. */
  let placement: boolean[] | null = null;

  const createSession = (): GameSession => {
    missedIds.clear();
    const rules = rulesForSpeed(prefs.get('speed'));
    const common = { nativeLanguage: text.lang, rng, learning: progress };
    if (placement !== null) {
      placement = [];
      const pools = levels.map((level) => library.baseWords(level));
      const testRules = { ...rules, wordsPerRound: pools.length * PLACEMENT.wordsPerLevel };
      return new GameSession(createPlacementMode(pools, PLACEMENT.wordsPerLevel), { ...common, items: pools.flat(), rules: testRules });
    }
    const itemIds = new Set(library.goalWords(prefs.get('level'), goal()).map((item) => item.id));
    const items = library.words(prefs.get('level'), goal());
    return new GameSession(mode, { ...common, items, rules, focus: { itemIds, share: GOAL_WORD_SHARE } });
  };

  const showPlacementResult = (answers: readonly boolean[]): void => {
    const index = placedLevel(answers, PLACEMENT.wordsPerLevel, levels.length, PLACEMENT.passShare);
    const level = levels[index] ?? firstLevel;
    prefs.set('level', level);
    const body = [text.t('placement.done', { level }), text.t(`level.${level}`), text.t('placement.change')];
    menu.showMessage('placement.result', body, 'menu.play', play);
  };

  const game = createGame(host, {
    text,
    audio,
    laneCount: GAME_RULES.laneCount,
    createSession,
    onMenu: () => flow.leave(),
    onAnswer: (itemId, correct) => {
      if (!correct) missedIds.add(itemId);
      placement?.push(correct);
      void progress.recordAnswer(itemId, correct);
    },
    onGameOver: (score, correct, answered) => {
      analytics.track(ANALYTICS_EVENTS.gameOver, { score, correct, answered, mode: mode.id });
      if (placement !== null) {
        const answers = placement;
        return flow.finish(() => showPlacementResult(answers));
      }
      const isNewBest = score > prefs.get('best');
      if (isNewBest) prefs.set('best', score);
      const missed = library.words(prefs.get('level'), goal())
        .filter((item) => missedIds.has(item.id))
        .map((item) => ({ prompt: item.target.text, answer: answerOf(item) }));
      const result = { score, correct, answered, bestScore: prefs.get('best'), isNewBest, progress: levelProgress(prefs.get('level')), missed };
      showHome = () => menu.showGameOver(result, play, () => sideMenu.openPage(LEVEL_PAGE_ID));
      flow.finish(showHome);
    },
  });

  const showStart = (): void => {
    showHome = showStart;
    const level = prefs.get('level');
    menu.showStart(text.t('menu.path', { goal: goalName(), level }), levelProgress(level), !progress.hasAnswers(), play);
  };
  const showPause = (): void => {
    showHome = showPause;
    menu.showPause(() => flow.resume(), () => backStack.back());
  };
  let showHome = showStart;
  const flow = new GameFlow(game, menu, backStack, showStart, showPause);

  function play(): void {
    placement = null;
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: mode?.id ?? '' });
    flow.play();
  }

  function showPlacementIntro(): void {
    const count = levels.length * PLACEMENT.wordsPerLevel;
    menu.showMessage('placement.title', [text.t('placement.intro', { count }), text.t('menu.howToPlay')], 'placement.start', () => {
      placement = [];
      flow.play();
    });
  }

  const onboarding = new Onboarding(menu, text, backStack, levels, (id) => id === BASE_GOAL || library.hasGoalWords(id), (plan: LearningPlan) => {
    prefs.set('goal', plan.goal);
    prefs.set('minutes', plan.minutes);
    if (plan.level !== null) prefs.set('level', plan.level);
    applyDailyPlan();
    backStack.unwind(plan.level === null ? showPlacementIntro : showStart);
  });

  const pages: PageContext = {
    text,
    currentLevel: () => prefs.get('level'),
    bestScore: () => prefs.get('best'),
    levels: () => CEFR_LEVELS.map((level) => ({ level, progress: levels.includes(level) ? levelProgress(level) : null })),
    words: () => library.allWords().flatMap((item): WordInfo[] => {
      const status = progress.status(item.id);
      const record = progress.record(item.id);
      if (status === undefined || record === undefined) return [];
      return [{ prompt: item.target.text, answer: answerOf(item), status, correct: record.correct, wrong: record.lapses }];
    }),
    speed: () => prefs.get('speed'),
    setSpeed: (value) => prefs.set('speed', value),
    plan: () => ({ goal: goalName(), time: text.t('plan.answers', { count: levelProgress(prefs.get('level')).dailyGoal }) }),
    changePlan: () => {
      sideMenu.release();
      backStack.replaceTop(showStart);
      onboarding.start();
    },
    playLevel: (level) => {
      prefs.set('level', level);
      sideMenu.release();
      play();
    },
  };
  const sideMenu = new SideMenu(menu, menuPages, pages, backStack, () => showHome());

  if (prefs.get('goal') === null) onboarding.start();
  else showStart();
}

void main();
