import type { CefrLevel } from '../core/types';
import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import { el } from './dom';
import { missedWords, progressPanel, type MissedWord } from './progressPanel';

/** DOM overlay for screens that are mostly text; real HTML gives free RTL layout and accessibility. */
export class Menu {
  private readonly root: HTMLElement;

  constructor(host: HTMLElement, private readonly text: UiText) {
    this.root = document.createElement('div');
    this.root.className = 'menu';
    host.appendChild(this.root);
  }

  showStart(
    bestScore: number,
    progress: ProgressSummary,
    levels: readonly CefrLevel[],
    selected: CefrLevel,
    onSelect: (level: CefrLevel) => void,
    onPlay: () => void,
  ): void {
    this.render([
      el('h1', this.text.t('app.title')),
      el('p', this.text.t('menu.howToPlay')),
      progressPanel(this.text, progress),
      ...(bestScore > 0 ? [el('p', this.text.t('menu.bestScore', { score: bestScore }), 'muted')] : []),
      ...(levels.length > 1 ? [this.levelPicker(levels, selected, onSelect)] : []),
      this.button(this.text.t('menu.play'), onPlay),
    ]);
  }

  private levelPicker(
    levels: readonly CefrLevel[],
    selected: CefrLevel,
    onSelect: (level: CefrLevel) => void,
  ): HTMLElement {
    const group = el('fieldset', '', 'levels');
    group.append(el('legend', this.text.t('menu.level')));
    for (const level of levels) {
      const label = el('label', level);
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'level';
      input.value = level;
      input.checked = level === selected;
      input.addEventListener('change', () => onSelect(level));
      label.prepend(input);
      group.append(label);
    }
    return group;
  }

  showGameOver(
    score: number,
    bestScore: number,
    isNewBest: boolean,
    progress: ProgressSummary,
    missed: readonly MissedWord[],
    onPlay: () => void,
    onChangeLevel?: () => void,
  ): void {
    this.render([
      el('h2', this.text.t('gameOver.title')),
      el('p', this.text.t('gameOver.score', { score }), 'big'),
      el('p', this.text.t(isNewBest ? 'gameOver.newBest' : 'menu.bestScore', { score: bestScore }), 'muted'),
      ...missedWords(this.text, missed),
      progressPanel(this.text, progress),
      this.button(this.text.t('gameOver.playAgain'), onPlay),
      ...this.changeLevelButton(onChangeLevel),
    ]);
  }

  private changeLevelButton(onChangeLevel?: () => void): HTMLElement[] {
    return onChangeLevel ? [this.button(this.text.t('gameOver.changeLevel'), onChangeLevel)] : [];
  }

  showError(messageKey: string, onChangeLevel?: () => void): void {
    this.render([el('p', this.text.t(messageKey)), ...this.changeLevelButton(onChangeLevel)]);
  }

  hide(): void {
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  private render(children: HTMLElement[]): void {
    const card = el('div', '', 'card');
    card.replaceChildren(...children);
    this.root.replaceChildren(card);
    this.root.hidden = false;
    this.root.querySelector<HTMLElement>('input:checked, button')?.focus();
  }

  private button(label: string, onClick: () => void): HTMLElement {
    const node = el('button', label);
    node.addEventListener('click', onClick, { once: true });
    return node;
  }
}
