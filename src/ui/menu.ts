import { VARIETY } from '../config/variety';
import type { SoundId } from '../config/sounds';
import type { BossResult, PlantsResult } from '../core/session';
import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import type { ShareOutcome } from '../services/ShareService';
import { button, el } from './dom';
import { earnedBadges } from './farmPanel';
import type { SayWord } from './listenButton';
import { feedbackPanel, type Feedback } from './feedbackPanel';
import { coinWallet } from './coinFlight';
import { mascot } from './mascot';
import { pathMap, type PathView } from './pathMap';
import { shareButton } from './shareButton';
import { soundButton, type SoundSwitch } from './soundButton';
import { bloomedWords, dailyPanel, missedWords, type MissedWord } from './progressPanel';

export interface GameResult {
  readonly titleKey: string;
  /** Null when the game was not a step of the path. */
  readonly step: StepOutcome | null;
  readonly score: number;
  readonly correct: number;
  readonly answered: number;
  readonly bestScore: number;
  readonly isNewBest: boolean;
  readonly progress: ProgressSummary;
  readonly missed: readonly MissedWord[];
  /** Words that flowered in this round. */
  readonly bloomed: readonly string[];
  /** Farm coins earned in this round. */
  readonly coins: number;
  /** All coins the player has now. */
  readonly wallet: number;
  /** Ids of badges earned in this round. */
  readonly badges: readonly string[];
  readonly boss: BossResult;
  readonly bossId: string | null;
  readonly plants: PlantsResult;
  /** Set at moments worth asking the player what they think. */
  readonly feedback: Feedback | null;
}

export interface StepOutcome {
  readonly isPassed: boolean;
  /** Extra coins for the step. */
  readonly reward: number;
  /** Shown when it was not reached. */
  readonly goal: string;
}

export interface HomeInfo {
  /** Goal and level, ready to show. */
  readonly plan: string;
  readonly map: PathView;
  readonly coins: number;
  /** Whether the coins are enough for an upgrade. */
  readonly canUpgrade: boolean;
  readonly isFirstVisit: boolean;
  /** Words waiting for review, in all levels. */
  readonly due: number;
  readonly progress: ProgressSummary;
}

export interface ScreenOptions {
  /** Buttons that stay in view below the scrolling part. */
  readonly actions?: readonly HTMLElement[];
  readonly hasTabs?: boolean;
  readonly keepScroll?: boolean;
}

/** DOM overlay for screens that are mostly text; real HTML gives free RTL layout and accessibility. */
export class Menu {
  private readonly root: HTMLElement;
  private homeFacts: HTMLElement | null = null;

  constructor(host: HTMLElement, private readonly text: UiText, private readonly createTabs: () => HTMLElement, private readonly play: (sound: SoundId) => void) {
    this.root = el('div', '', 'menu');
    host.appendChild(this.root);
  }

  showStart({ plan, map, coins, canUpgrade, isFirstVisit, due, progress }: HomeInfo, onPlay: () => void, onCoins: () => void): void {
    const facts = el('div', '', 'home-facts');
    this.homeFacts = facts;
    facts.append(el('span', plan), button(this.text.t(canUpgrade ? 'home.coins.upgrade' : 'home.coins', { coins }), 'home-coins', onCoins));
    const goalDone = progress.correctToday >= progress.dailyGoal;
    // Regular players know the rules; they stay available in the settings page.
    const words = isFirstVisit ? 'menu.howToPlay' : goalDone ? 'mascot.goalDone' : due > 0 ? 'mascot.due' : 'mascot.hello';
    this.showScreen([
      facts,
      ...(isFirstVisit ? [el('h1', this.text.t('app.title'))] : []),
      this.elephant(this.text.t(words, { due })),
      ...(isFirstVisit ? [] : [pathMap(this.text, map), dailyPanel(this.text, progress)]),
    ], { actions: [button(this.text.t('menu.play'), 'primary', onPlay)], hasTabs: true });
  }

  private elephant(words: string): HTMLElement {
    return mascot({ text: this.text, play: this.play }, words);
  }

  isHomeShown(): boolean {
    return this.homeFacts?.isConnected ?? false;
  }

  /** One message with one way on. */
  showMessage(titleKey: string, body: readonly string[], actionKey: string, onAction: () => void): void {
    this.showScreen([el('h2', this.text.t(titleKey)), ...body.map((line) => el('p', line))],
      { actions: [button(this.text.t(actionKey), 'primary', onAction)] });
  }

  showPause(sound: SoundSwitch, onResume: () => void, onQuit: () => void): void {
    this.showScreen([el('h2', this.text.t('pause.title')), this.elephant(this.text.t('pause.saved')), el('p', this.text.t('pause.present', { count: VARIETY.streakForPower }), 'small'), el('p', this.text.t('pause.known'), 'small')], {
      actions: [
        button(this.text.t('pause.resume'), 'primary', onResume),
        soundButton(this.text, sound),
        button(this.text.t('pause.quit'), 'secondary', onQuit),
      ],
    });
  }

  showGameOver(result: GameResult, say: SayWord, onPlay: () => void, onShare: () => Promise<ShareOutcome>): void {
    const { titleKey, step, boss, bossId, plants, score, correct, answered, bestScore, isNewBest, progress, missed, bloomed, coins, wallet, badges, feedback } = result;
    const reward = step?.isPassed === true ? step.reward : 0;
    const purse = coinWallet((sum) => this.text.t('home.coins', { coins: sum }), wallet, coins + reward);
    const again = button(this.text.t(step === null ? 'gameOver.playAgain' : step.isPassed ? 'step.next' : 'step.again'), 'primary', onPlay);
    this.showScreen([
      purse.node,
      el('h2', this.text.t(titleKey)),
      ...(step === null ? [] : [el('p', step.isPassed ? this.text.t('step.reward', { coins: step.reward }) : step.goal, 'due')]),
      el('p', this.text.t('gameOver.correct', { correct, total: answered }), 'big'),
      el('p', `${this.text.t('gameOver.score', { score })} · ${this.text.t(isNewBest ? 'gameOver.newBest' : 'menu.bestScore', { score: bestScore })}`, 'muted'),
      ...(boss === null ? [] : [el('p', this.text.t(`gameOver.boss.${boss}`, { boss: this.text.t(`boss.${bossId}`) }), 'due')]),
      ...(plants === null ? [] : [el('p', this.text.t(plants.saved === plants.total ? 'gameOver.plants.all' : 'gameOver.plants', plants), 'due')]),
      ...(coins > 0 ? [el('p', this.text.t('gameOver.coins', { coins }), 'coins')] : []),
      ...earnedBadges(this.text, badges),
      ...bloomedWords(this.text, bloomed),
      dailyPanel(this.text, progress),
      ...missedWords(this.text, missed, say),
      ...(feedback === null ? [] : [feedbackPanel(this.text, feedback)]),
    ], { actions: [again, shareButton(this.text, onShare)], hasTabs: true });
    purse.start(again, () => this.play('coin'));
  }

  showError(messageKey: string): void {
    this.showScreen([el('p', this.text.t(messageKey))]);
  }

  hide(): void {
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  /** Replaces the current screen: a part that scrolls when it must, buttons that never do, and the tabs. */
  showScreen(children: readonly HTMLElement[], { actions = [], hasTabs = false, keepScroll = false }: ScreenOptions = {}): void {
    const scrollTop = keepScroll ? (this.root.querySelector('.scroll')?.scrollTop ?? 0) : 0;
    const scroll = el('div', '', 'scroll');
    const card = el('main', '', 'card');
    card.append(...children);
    scroll.append(card);
    this.root.replaceChildren(scroll);
    if (actions.length > 0) {
      const footer = el('div', '', 'actions');
      footer.append(...actions);
      this.root.append(footer);
    }
    if (hasTabs) this.root.append(this.createTabs());
    this.root.hidden = false;
    scroll.scrollTop = scrollTop;
    // Screen readers start at the new screen; no button is outlined before the player uses a keyboard.
    card.tabIndex = -1;
    card.focus({ preventScroll: true });
  }
}
