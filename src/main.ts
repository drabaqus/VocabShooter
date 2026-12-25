import '@fontsource-variable/baloo-bhaijaan-2';
import './ui/theme.css';
import './ui/styles.css';
import './ui/farm.css';
import './ui/mascot.css';
import './ui/home.css';

import { CEFR_LEVELS, createSeededRng, getGameMode, placedLevel, type CefrLevel, type WordItem } from './core';
import { bundledLocaleSources, bundledPackSources, bundledThingSources } from './content/bundled';
import { CONTACT_EMAIL } from './config/contact';
import { MIN_ACCOUNT_AGE } from './config/firebase';
import { FARM_RULES } from './config/farm';
import type { SoundId } from './config/sounds';
import { DEFAULT_THEME, THEME_CHOICES } from './config/theme';
import { LISTEN_PAUSE_MS, LISTENING_CHOICES, SPEECH_LOCALES, type ListeningChoice } from './config/speech';
import { createUiText, loadLocales, loadPacks, taughtLanguages, thingNames, WordLibrary } from './content';
import {
  createWebAudio,
  createWebSpeech,
  downloadInBrowser,
  FarmService,
  LocalStorageService,
  mailLink,
  NoopAnalyticsService,
  oneOf,
  score,
  someOf,
  PreferencesService,
  ProgressService,
  RoundLog,
  systemClock,
  WebAppService,
  WebFileService,
  WebHapticsService,
  WebShareService,
  type FileService,
  type HapticsService,
  type AnalyticsService,
  type AudioService,
  type ShareService,
  type SpeechService,
  type SpeechStatus,
  type StorageService,
} from './services';
import { DEFAULT_FIRING, DEFAULT_SPEED, FIRE_SIDES, FIRING_CHOICES, GAME_RULES, GAME_SPEEDS, nextSpeed, SHOT_PULSE_MS, VIBRATION_CHOICES, type FireSide, type VibrationChoice } from './config/game';
import { GUIDE_IDS, type GuideId } from './config/guides';
import { isCardGame, PRACTICE_GAME_LIST, type CardGameId, type PracticeGameId } from './config/games';
import { BASE_GOAL, DAILY_MINUTES, DAILY_PLANS, GOAL_IDS, PLACEMENT, type DailyMinutes, type GoalId } from './config/goals';
import { LEARNING_RULES } from './config/learning';
import { FONT } from './config/layout';
import { ANALYTICS_EVENTS, DEFAULT_SETTINGS, STORAGE_KEYS, STORAGE_NAMESPACE, levelKey, pathKey, wordMemoryKey } from './config/settings';
import { createBrowserBackStack } from './ui/BackStack';
import { accountButton, type AccountActions } from './ui/accountPanel';
import { AccountScreens } from './ui/AccountScreens';
import type { Feedback } from './ui/feedbackPanel';
import { restoreButton } from './ui/backupPanel';
import { createGame } from './ui/createGame';
import type { RoundResult } from './ui/GameScene';
import { button, el } from './ui/dom';
import { guideLines, guideTitle } from './ui/guide';
import { landsList } from './ui/landsSheet';
import { planSheet } from './ui/planSheet';
import { Sheet } from './ui/Sheet';
import { GameFlow } from './ui/GameFlow';
import { Menu, type StepOutcome } from './ui/menu';
import { stepGoal } from './ui/pathMap';
import { Onboarding, type LearningPlan } from './ui/Onboarding';
import { menuPages, type PageContext, type WordInfo } from './ui/pages';
import { TabNav } from './ui/TabNav';
import { ThemeSwitch } from './ui/theme';
import type { SoundSwitch } from './ui/soundButton';
import { createFarmWords } from './wiring/farmWords';
import { fetchFirebaseCode, loadFirebase, PlayerAccount } from './wiring/account';
import { createBackup } from './wiring/backup';
import { cardGames } from './wiring/cards';
import { guidesOf, guideOfGame, pageOf } from './wiring/guides';
import { isStepPassed, landViews, pathView, rewardFor, stepAt } from './wiring/path';
import { loadLanguageChoice } from './wiring/language';
import { cannonSkin, canUpgrade, gearOf, UPGRADES, workshopView } from './wiring/upgrades';
import { createRound, type RoundKind } from './wiring/rounds';

const HOUR_MS = 3_600_000;

/** How a game ended; boss and plants only where there were any. */
type RoundScore = Pick<RoundResult, 'score' | 'correct' | 'answered'> & Partial<Pick<RoundResult, 'boss' | 'bossId' | 'plants'>>;

/** Wiring only: pick implementations, load content, hand everything to the UI. */
async function main(): Promise<void> {
  const host = document.getElementById('app');
  if (host === null) return;
  const log = (message: string): void => console.warn(message);
  const app = new WebAppService(window);
  // While developing, a saved copy would hide changes.
  if (import.meta.env.PROD) void app.start('./sw.js');

  const locales = loadLocales(bundledLocaleSources, log);
  const locale = locales.get(DEFAULT_SETTINGS.nativeLanguage) ?? locales.values().next().value;
  if (locale === undefined) throw new Error('No valid locale bundled');
  const storage: StorageService = new LocalStorageService(STORAGE_NAMESPACE);
  const allPacks = loadPacks(bundledPackSources, log);
  const languages = taughtLanguages(allPacks, locale.lang, GOAL_IDS, BASE_GOAL, GAME_RULES.laneCount);
  const language = await loadLanguageChoice(storage, languages, () => location.reload());
  const targetLanguage = language.current;
  const fallbackLocale = locales.get(DEFAULT_SETTINGS.fallbackLanguage);
  const text = createUiText(locale, fallbackLocale, { language: createUiText(locale, fallbackLocale).t(`language.${targetLanguage}`) });
  document.documentElement.lang = text.lang;
  document.documentElement.dir = text.dir;
  document.title = text.t('app.title');

  const theme = new ThemeSwitch();
  const menu = new Menu(host, text, (): HTMLElement => nav.bar(), (sound) => playSound(sound));
  const packs = allPacks.filter((pack) => pack.targetLanguage === targetLanguage);
  const library = new WordLibrary(packs, text.lang, GOAL_IDS, BASE_GOAL, GAME_RULES.laneCount);
  const { levels } = library;
  const firstLevel = levels[0];
  const mode = getGameMode(DEFAULT_SETTINGS.modeId);
  if (mode === undefined || firstLevel === undefined) {
    menu.showError('error.noContent');
    return;
  }

  const analytics: AnalyticsService = new NoopAnalyticsService();
  const audio: AudioService = createWebAudio();
  const haptics: HapticsService = new WebHapticsService(navigator);
  const files: FileService = new WebFileService(navigator, downloadInBrowser);
  const sharing: ShareService = new WebShareService(navigator, location.origin + location.pathname);
  const speech: SpeechService = createWebSpeech(targetLanguage, SPEECH_LOCALES[targetLanguage] ?? []);
  // Canvas text does not wait for web fonts; load both scripts before the first frame.
  await Promise.all([
    document.fonts.load(`400 ${FONT.optionSize}px ${FONT.face}`, 'سیب apple'),
    document.fonts.load(`700 ${FONT.promptSize}px ${FONT.face}`, 'سیب apple'),
  ]).catch(() => undefined);

  const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
  const rng = createSeededRng(seed);
  const prefs = new PreferencesService(storage, {
    level: oneOf<CefrLevel | null>(levelKey(targetLanguage), levels, null),
    speed: oneOf(STORAGE_KEYS.speed, GAME_SPEEDS, DEFAULT_SPEED),
    goal: oneOf<GoalId | null>(STORAGE_KEYS.goal, GOAL_IDS, null),
    minutes: oneOf<DailyMinutes | null>(STORAGE_KEYS.dailyMinutes, DAILY_MINUTES, null),
    theme: oneOf(STORAGE_KEYS.theme, THEME_CHOICES, DEFAULT_THEME),
    listening: oneOf<ListeningChoice>(STORAGE_KEYS.listening, LISTENING_CHOICES, 'on'),
    firing: oneOf(STORAGE_KEYS.firing, FIRING_CHOICES, DEFAULT_FIRING),
    fireSide: oneOf<FireSide>(STORAGE_KEYS.fireSide, FIRE_SIDES, 'left'),
    vibration: oneOf<VibrationChoice>(STORAGE_KEYS.vibration, VIBRATION_CHOICES, 'on'),
    guides: someOf(STORAGE_KEYS.guides, GUIDE_IDS),
    sound: oneOf<boolean>(STORAGE_KEYS.sound, [true, false], true),
    best: score(STORAGE_KEYS.bestScore),
    path: score(pathKey(targetLanguage)),
    sprint: score(STORAGE_KEYS.bestGames.sprint),
    battle: score(STORAGE_KEYS.bestGames.battle),
    defence: score(STORAGE_KEYS.bestGames.defence),
    pairs: score(STORAGE_KEYS.bestGames.pairs),
    letters: score(STORAGE_KEYS.bestGames.letters),
  });
  await prefs.load();
  theme.set(prefs.get('theme'));
  const playSound = (id: SoundId): void => audio.play(id);
  // Unmuting starts the audio, which browsers refuse before the first tap.
  if (!prefs.get('sound')) audio.setMuted(true);
  const sound: SoundSwitch = {
    isOn: () => prefs.get('sound'),
    set: (on) => {
      prefs.set('sound', on);
      audio.setMuted(!on);
      if (!on) speech.stop();
    },
  };

  const progress = new ProgressService(storage, systemClock, LEARNING_RULES, {
    words: wordMemoryKey(targetLanguage),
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
  const spokenOf = ({ target }: WordItem) => target.spoken ?? target.text;
  const spokenById = new Map(library.allWords().map((item) => [item.id, spokenOf(item)]));
  const say = (spoken: string): void => void speech.say(spoken);
  // 'stopped' only means that the next word came in between.
  const isHeard = (status: SpeechStatus): boolean => status === 'started' || status === 'stopped';
  let listenAgainAt = 0;
  const canListen = (): boolean => sound.isOn() && prefs.get('listening') === 'on' && systemClock.now() >= listenAgainAt && (speech.status() === 'ready' || isHeard(speech.status()));
  const [sampleWord = ''] = spokenById.values();
  const answerOf = (item: WordItem) => item.translations[text.lang] ?? '';
  const goalName = () => text.t(`goal.${goal()}`);
  const feedback: Feedback = {
    email: CONTACT_EMAIL,
    link: () => mailLink(CONTACT_EMAIL, text.t('feedback.subject'), text.t('feedback.letter', { level: level(), steps: prefs.get('path'), device: navigator.userAgent })),
  };
  const backStack = createBrowserBackStack();
  const sheet = new Sheet(host, backStack, text.t('sheet.close'));
  let kind: RoundKind = { type: 'normal' };
  const placementAnswers: boolean[] = [];
  const level = (): CefrLevel => prefs.get('level') ?? firstLevel;
  const farm = new FarmService(storage, STORAGE_KEYS.farm, FARM_RULES, createFarmWords(library, progress, level, goal));
  await farm.load();
  const round = new RoundLog(progress, farm);

  const showPlacementResult = (): void => {
    const index = placedLevel(placementAnswers, PLACEMENT.wordsPerLevel, levels.length, PLACEMENT.passShare);
    const placed = levels[index] ?? firstLevel;
    prefs.set('level', placed);
    const body = [text.t('placement.done', { level: placed }), text.t(`level.${placed}`), text.t('placement.change')];
    menu.showMessage('placement.result', body, 'menu.play', play);
  };

  const game = createGame(host, {
    text,
    audio,
    laneCount: GAME_RULES.laneCount,
    theme: () => theme.current(),
    cannonSkin: () => cannonSkin(farm.view()),
    speed: () => prefs.get('speed'),
    changeSpeed: () => {
      prefs.set('speed', nextSpeed(prefs.get('speed')));
      return prefs.get('speed');
    },
    firing: () => prefs.get('firing'),
    fireSide: () => prefs.get('fireSide'),
    vibrate: () => {
      if (prefs.get('vibration') === 'on') haptics.pulse(SHOT_PULSE_MS);
    },
    createSession: () => {
      round.start();
      placementAnswers.length = 0;
      return createRound(kind, { library, progress, mode, rng, nativeLanguage: text.lang, level, goal, gear: () => gearOf(farm.view()), canListen });
    },
    sayWord: async (itemId) => {
      const spoken = spokenById.get(itemId);
      if (!sound.isOn() || spoken === undefined) return false;
      return isHeard(await speech.say(spoken));
    },
    dropWaitingWord: () => speech.dropWaiting(),
    onKnown: (itemId) => void progress.markKnown(itemId),
    onCannotListen: () => {
      speech.stop();
      listenAgainAt = systemClock.now() + LISTEN_PAUSE_MS;
    },
    onMenu: () => flow.leave(),
    onAnswer: (itemId, correct) => {
      const isTest = kind.type === 'placement';
      if (isTest) placementAnswers.push(correct);
      round.record(itemId, correct, isTest);
    },
    onGameOver: (result) => {
      endRound(result, mode.id);
      if (kind.type === 'placement') return flow.finish(showPlacementResult);
      flow.finish(roundResult(kind, result));
    },
  });

  function endRound({ score: points, correct, answered }: RoundScore, modeId: string): void {
    analytics.track(ANALYTICS_EVENTS.gameOver, { score: points, correct, answered, mode: modeId });
    playSound(round.badges.length > 0 ? 'badge' : 'roundOver');
    account.save();
  }

  function roundResult(finished: RoundKind, result: RoundResult): () => void {
    if (finished.type === 'game') return resultScreen(finished.id, result, () => startRound(finished));
    if (finished.type !== 'step') return resultScreen(null, result, () => startRound({ type: 'normal' }));
    const step = stepAt(finished.done);
    const isPassed = isStepPassed(step, result);
    const outcome: StepOutcome = { isPassed, reward: rewardFor(step), goal: stepGoal(text, pathView(finished.done)) };
    if (isPassed) {
      farm.reward(outcome.reward);
      prefs.set('path', Math.max(prefs.get('path'), finished.done + 1));
    }
    const gameId = step.kind === 'normal' ? null : step.kind === 'boss' ? 'battle' : step.kind;
    return resultScreen(gameId, result, play, outcome);
  }

  /** Saves a new best score; the screen itself is drawn when the returned function runs. */
  function resultScreen(gameId: PracticeGameId | null, { score: points, correct, answered, boss = null, bossId = null, plants = null }: RoundScore, again: () => void, step: StepOutcome | null = null): () => void {
    const record = gameId ?? 'best';
    const isNewBest = points > prefs.get(record);
    if (isNewBest) prefs.set(record, points);
    const played = library.allWords();
    const bloomed = played.filter((item) => round.bloomed.has(item.id)).map((item) => item.target.text);
    const missed = played.filter((item) => round.missed.has(item.id))
      .map((item) => ({ prompt: item.target.text, answer: answerOf(item), spoken: spokenOf(item) }));
    const titleKey = step !== null ? (!step.isPassed ? 'step.failed' : boss === 'defeated' ? 'step.landDone' : 'step.passed') : gameId === null ? 'gameOver.title' : `game.${gameId}`;
    const result = { titleKey, step, boss, bossId, plants, score: points, correct, answered, bestScore: prefs.get(record), isNewBest, progress: levelProgress(level()), missed, bloomed, coins: round.coins, wallet: farm.view().coins, badges: [...round.badges], feedback: step !== null && boss === 'defeated' ? feedback : null };
    const message = text.t('share.message', { correct, total: answered, app: text.t('app.title') });
    return () => menu.showGameOver(result, say, again, () => sharing.share(message));
  }

  const showStart = (): void => {
    const farmNow = farm.view();
    menu.showStart({
      map: pathView(prefs.get('path')),
      plan: text.t(languages.length > 1 ? 'menu.path.language' : 'menu.path', { goal: goalName(), level: level() }),
      coins: farmNow.coins,
      canUpgrade: canUpgrade(farmNow),
      isFirstVisit: !progress.hasAnswers(),
      due: progress.summary(library.allWords().map((item) => item.id)).due,
      progress: levelProgress(level()),
    }, {
      play,
      openPlan: () => openPlan(showStart),
      openShop: () => nav.openPage('workshop'),
      openMap: () => sheet.open(text.t('home.openMap'), [landsList(text, landViews(prefs.get('path')))]),
      openProfile: () => nav.openPage('profile'),
    });
  };
  const showPause = (): void => {
    const page = pageOf(kind);
    menu.showPause(guidesOf(kind, prefs.get('firing')), sound, () => flow.resume(), () => backStack.back(page === null ? undefined : () => nav.openPage(page)));
  };
  const flow = new GameFlow(game, menu, backStack, showStart, showPause);

  /** The next step of the path. */
  function play(): void {
    startRound({ type: 'step', done: prefs.get('path') });
  }

  /** Explains what is new to the player before a game. */
  function withGuide(ids: readonly GuideId[], start: () => void): void {
    const unseen = ids.filter((id) => !prefs.get('guides').includes(id));
    const [first, ...others] = unseen;
    if (first === undefined) return start();
    sheet.open(guideTitle(text, first), [guideLines(text, first), ...others.flatMap((id) => [el('h3', guideTitle(text, id)), guideLines(text, id)]), button(text.t('guide.start'), 'primary', () => {
      prefs.set('guides', [...prefs.get('guides'), ...unseen]);
      start();
    })]);
  }

  /** On top of whatever is open: a sheet gives its place in the history to the game. */
  function startRound(next: RoundKind, prepare: () => void = () => undefined): void {
    withGuide(guidesOf(next, prefs.get('firing')), () => {
      const begin = (): void => {
        prepare();
        kind = next;
        startNow();
      };
      if (sheet.isOpen()) sheet.leave(begin);
      else begin();
    });
  }

  function startNow(): void {
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: mode?.id ?? '' });
    flow.play();
  }

  function playCards(id: CardGameId): void {
    round.start();
    analytics.track(ANALYTICS_EVENTS.gameStart, { mode: id });
    backStack.assign(showStart);
    cardGames[id].start({
      menu, text, library, progress, round, rng, playSound,
      sayItem: (itemId) => {
        if (sound.isOn()) say(spokenById.get(itemId) ?? '');
      },
      onQuit: () => backStack.back(() => nav.openPage('practice')),
      onGameOver: (result) => {
        endRound(result, id);
        resultScreen(id, result, () => playCards(id))();
      },
    });
  }

  function showPlacementIntro(others: readonly HTMLElement[] = []): void {
    const count = levels.length * PLACEMENT.wordsPerLevel;
    menu.showMessage('placement.title', [text.t('placement.intro', { count }), text.t('menu.howToPlay')], 'placement.start', () => startRound({ type: 'placement' }), others);
  }

  /** Language, goal, level and daily time on one sheet; `after` redraws the screen below it. */
  function openPlan(after: () => void): void {
    sheet.open(text.t('sheet.plan'), planSheet(text, {
      languages, language: targetLanguage, levels,
      goal: goal(), level: level(), minutes: prefs.get('minutes') ?? DAILY_MINUTES[0],
      setLanguage: (code) => sheet.leave(() => pages.setLanguage(code)),
      setGoal: (value) => prefs.set('goal', value),
      setLevel: (value) => prefs.set('level', value),
      setMinutes: (value) => {
        prefs.set('minutes', value);
        applyDailyPlan();
      },
      test: () => sheet.leave(() => {
        nav.release();
        backStack.replaceTop(showStart);
        showPlacementIntro([button(text.t('placement.later'), 'secondary', () => backStack.back())]);
      }),
      done: () => sheet.close(),
    }), after);
  }

  const backup = createBackup(storage, languages);
  /** Everything in memory is out of date after progress from elsewhere came in. */
  const restart = (): void => {
    nav.release();
    backStack.unwind(() => location.reload());
  };
  const account = new PlayerAccount(storage, backup, async () => {
    await Promise.all([progress.load(), farm.load(), prefs.load()]);
    if (menu.isHomeShown()) showStart();
  }, loadFirebase);
  await account.load();
  const accountScreens = new AccountScreens(menu, text, {
    prepare: () => account.prepare(),
    signIn: () => account.signIn(),
    replacePlayer: () => account.replacePlayer(),
    cancelSignIn: () => account.cancelSignIn(),
    delete: () => account.delete(),
  }, { minAge: MIN_ACCOUNT_AGE, contactUrl: mailLink(CONTACT_EMAIL), contactEmail: CONTACT_EMAIL }, restart);
  const openSettings = (): void => nav.openPage('settings');
  const accountActions: AccountActions = {
    isSignedIn: () => account.isSignedIn(),
    email: () => account.email(),
    status: () => account.status(),
    onChange: (listener) => account.onChange(listener),
    expectSignIn: fetchFirebaseCode,
    openSignIn: () => accountScreens.signIn(openSettings),
    openDelete: () => accountScreens.delete(openSettings),
    openPrivacy: () => accountScreens.privacy(openSettings),
    signOut: () => void account.signOut().then(openSettings),
  };
  /** Shows what a backup holds. Nothing changes before the player agrees. */
  function openBackup(content: string, onCancel: () => void): boolean {
    const data = backup.read(content);
    if (data === null) return false;
    const restore = async (): Promise<void> => {
      await backup.restore(data);
      restart();
    };
    menu.showScreen([
      el('h2', text.t('backup.found')),
      el('p', text.t('backup.words', { count: backup.countWords(data) }), 'big'),
      el('p', text.t('backup.merge')),
    ], { actions: [button(text.t('backup.restore'), 'primary', () => void restore()), button(text.t('backup.cancel'), 'secondary', onCancel)] });
    return true;
  }

  const onboarding = new Onboarding(menu, text, backStack, levels, (id) => id === BASE_GOAL || library.hasGoalWords(id), (plan: LearningPlan) => {
    prefs.set('goal', plan.goal);
    prefs.set('minutes', plan.minutes);
    if (plan.level !== null) prefs.set('level', plan.level);
    applyDailyPlan();
    backStack.unwind(plan.level === null ? () => showPlacementIntro() : showStart);
  }, () => (prefs.get('goal') === null ? [
    accountButton(text, { isSignedIn: accountActions.isSignedIn, openSignIn: () => accountScreens.signIn(startOnboarding) }),
    ...restoreButton(text, (content) => openBackup(content, startOnboarding)),
  ] : []));

  const plotIds = GOAL_IDS.map((id) => ({ id, words: new Set(library.plotWords(id).map((item) => item.id)) }));
  const plotsOf = (itemId: string) => plotIds.filter(({ words }) => words.has(itemId)).map(({ id }) => id);
  const playFromMenu = (next: RoundKind): void => {
    startRound(next, () => nav.release());
  };
  const withBuySound = (isBought: boolean): boolean => {
    if (isBought) playSound('buy');
    return isBought;
  };
  const things = thingNames(bundledThingSources, targetLanguage);
  const pages: PageContext = {
    text,
    currentLevel: level,
    bestScore: () => prefs.get('best'),
    levels: () => CEFR_LEVELS.map((level) => ({ level, progress: levels.includes(level) ? levelProgress(level) : null })),
    words: () => library.allWords().flatMap((item): WordInfo[] => {
      const status = progress.status(item.id);
      const record = progress.record(item.id);
      const plant = progress.plant(item.id);
      if (status === undefined || record === undefined || plant === undefined) return [];
      return [{ id: item.id, plant, plots: plotsOf(item.id), prompt: item.target.text, answer: answerOf(item), spoken: spokenOf(item), status, correct: record.correct, wrong: record.lapses }];
    }),
    speed: () => prefs.get('speed'),
    sound,
    say,
    play: playSound,
    thingName: (id) => things.get(id),
    hoursToWater: () => {
      const next = Math.min(...library.allWords().map((item) => progress.record(item.id)?.dueAt ?? Infinity));
      return Math.max(1, Math.ceil((next - systemClock.now()) / HOUR_MS));
    },
    voice: { status: () => speech.status(), run: () => speech.say(sampleWord) },
    setSpeed: (value) => prefs.set('speed', value),
    firing: () => prefs.get('firing'),
    setFiring: (value) => prefs.set('firing', value),
    fireSide: () => prefs.get('fireSide'),
    setFireSide: (value) => prefs.set('fireSide', value),
    vibration: () => (haptics.isAvailable ? prefs.get('vibration') : null),
    setVibration: (value) => prefs.set('vibration', value),
    listening: () => prefs.get('listening'),
    setListening: (value) => {
      prefs.set('listening', value);
      listenAgainAt = 0;
    },
    theme: () => prefs.get('theme'),
    setTheme: (value) => {
      prefs.set('theme', value);
      theme.set(value);
    },
    languages,
    language: targetLanguage,
    setLanguage: (code) => {
      nav.release();
      backStack.unwind(() => void language.choose(code));
    },
    plan: () => ({ goal: goalName(), time: text.t('plan.answers', { count: levelProgress(level()).dailyGoal }) }),
    changePlan: () => {
      openPlan(openSettings);
    },
    backup: {
      save: async () => files.save(`${STORAGE_NAMESPACE}-${new Date().toLocaleDateString('sv')}.txt`, await backup.create()),
      open: (content) => openBackup(content, openSettings),
    },
    account: accountActions,
    feedback,
    app,
    waterGarden: () => {
      playSound('water');
      playFromMenu({ type: 'watering' });
    },
    games: () => PRACTICE_GAME_LIST.map(({ id, icon, minWords }) => {
      const known = library.allWords().filter((item) => progress.record(item.id) !== undefined && (!isCardGame(id) || cardGames[id].suits(item))).length;
      return { id, icon, best: prefs.get(id), wordsNeeded: Math.max(0, minWords - known) };
    }),
    playGame: (id) => {
      if (!isCardGame(id)) return playFromMenu({ type: 'game', id });
      withGuide([guideOfGame(id)], () => {
        const begin = (): void => {
          nav.release();
          playCards(id);
        };
        // Cards need one place in the history, the one the page has.
        if (sheet.isOpen()) sheet.close(begin);
        else begin();
      });
    },
    playPlot: (plot) => playFromMenu({ type: 'plot', plot }),
    workshop: () => workshopView(farm.view()),
    buyUpgrade: (id) => {
      const upgrade = UPGRADES.get(id);
      return withBuySound(upgrade !== undefined && farm.buyUpgrade(upgrade));
    },
    buyPlot: (id) => withBuySound(farm.buyPlot(id)),
    farm: () => {
      // A language may have no words yet for some goals; their plots wait until it does.
      const view = farm.view();
      return { ...view, plots: view.plots.filter(({ id }) => library.plotWords(id, level()).length >= GAME_RULES.laneCount) };
    },
    buy: (item) => withBuySound(farm.buy(item)),
    openPage: (id) => nav.openPage(id),
    playLevel: (level) => {
      prefs.set('level', level);
      playFromMenu({ type: 'normal' });
    },
  };
  const nav = new TabNav(menu, menuPages, pages, backStack, showStart);

  const askLanguage = (): void => onboarding.askLanguage(languages, (code) => {
    void language.choose(code);
    if (code !== targetLanguage) return;
    backStack.push(askLanguage);
    onboarding.start();
  });
  const isNewLanguage = prefs.get('level') === null && !progress.hasAnswers();
  function startOnboarding(): void {
    if (languages.length > 1 && !language.isChosen) askLanguage();
    else onboarding.start();
  }
  if (prefs.get('goal') === null) startOnboarding();
  else if (isNewLanguage && levels.length > 1) {
    onboarding.askOnlyLevel((chosen) => {
      if (chosen === null) return showPlacementIntro();
      prefs.set('level', chosen);
      showStart();
    }, { codes: languages.filter((code) => code !== targetLanguage), choose: (code) => void language.choose(code) });
  } else showStart();

  // Beside the game: the player never waits for the network.
  void account.resume();
  window.addEventListener('online', () => void account.resume());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') account.save();
  });
}

void main();
