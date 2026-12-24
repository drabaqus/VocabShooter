import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import { button, el } from './dom';
import { earnedBadges } from './farmPanel';
import type { SayWord } from './listenButton';
import { soundButton, type SoundSwitch } from './soundButton';
import { bloomedWords, dailyPanel, missedWords, wordsPanel, type MissedWord } from './progressPanel';

export interface GameResult {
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
  /** Ids of badges earned in this round. */
  readonly badges: readonly string[];
}

/** DOM overlay for screens that are mostly text; real HTML gives free RTL layout and accessibility. */
export class Menu {
  private readonly root: HTMLElement;

  constructor(host: HTMLElement, private readonly text: UiText, private readonly onOpenMenu: () => void) {
    this.root = el('div', '', 'menu');
    host.appendChild(this.root);
  }

  showStart(path: string, progress: ProgressSummary, isFirstVisit: boolean, onPlay: () => void): void {
    this.showCard([
      el('h1', this.text.t('app.title')),
      // Regular players know the rules; they stay available in the settings page.
      ...(isFirstVisit ? [el('p', this.text.t('menu.howToPlay'))] : []),
      dailyPanel(this.text, progress),
      el('p', path, 'muted'),
      button(this.text.t('menu.play'), 'primary', onPlay),
    ], true);
  }

  /** One message with one way on. */
  showMessage(titleKey: string, body: readonly string[], actionKey: string, onAction: () => void): void {
    this.showCard([
      el('h2', this.text.t(titleKey)),
      ...body.map((line) => el('p', line)),
      button(this.text.t(actionKey), 'primary', onAction),
    ], false);
  }

  showPause(sound: SoundSwitch, onResume: () => void, onQuit: () => void): void {
    this.showCard([
      el('h2', this.text.t('pause.title')),
      el('p', this.text.t('pause.saved'), 'muted'),
      button(this.text.t('pause.resume'), 'primary', onResume),
      soundButton(this.text, sound),
      button(this.text.t('pause.quit'), 'secondary', onQuit),
    ], true);
  }

  showGameOver(result: GameResult, say: SayWord, onPlay: () => void, onGarden: () => void, onChangeLevel: () => void): void {
    const { score, correct, answered, bestScore, isNewBest, progress, missed, bloomed, coins, badges } = result;
    this.showCard([
      el('h2', this.text.t('gameOver.title')),
      el('p', this.text.t('gameOver.correct', { correct, total: answered }), 'big'),
      el('p', this.text.t('gameOver.score', { score })),
      el('p', this.text.t(isNewBest ? 'gameOver.newBest' : 'menu.bestScore', { score: bestScore }), 'muted'),
      ...(coins > 0 ? [el('p', this.text.t('gameOver.coins', { coins }), 'coins')] : []),
      ...earnedBadges(this.text, badges),
      ...bloomedWords(this.text, bloomed),
      ...missedWords(this.text, missed, say),
      dailyPanel(this.text, progress),
      wordsPanel(this.text, progress),
      button(this.text.t('gameOver.playAgain'), 'primary', onPlay),
      button(this.text.t('garden.title'), 'secondary', onGarden),
      button(this.text.t('gameOver.changeLevel'), 'secondary', onChangeLevel),
    ], true);
  }

  showError(messageKey: string): void {
    this.showCard([el('p', this.text.t(messageKey))], false);
  }

  hide(): void {
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  /** Replaces the current screen with a card; the menu button sits outside it, in the corner. */
  showCard(children: readonly HTMLElement[], withMenuButton: boolean, keepScroll = false): void {
    const scrollTop = keepScroll ? this.root.scrollTop : 0;
    const card = el('div', '', 'card');
    card.append(...children);
    this.root.replaceChildren(card);
    if (withMenuButton) {
      const open = button('☰', 'menu-button', this.onOpenMenu);
      open.setAttribute('aria-label', this.text.t('nav.open'));
      this.root.append(open);
    }
    this.root.hidden = false;
    this.root.scrollTop = scrollTop;
    this.root.querySelector<HTMLElement>('.primary, button')?.focus({ preventScroll: true });
  }

  /** Lays something over the current screen without replacing it. */
  showOver(layer: HTMLElement): void {
    this.root.append(layer);
    layer.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }
}
