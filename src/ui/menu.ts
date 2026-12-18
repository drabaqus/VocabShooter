import type { CefrLevel } from '../core/types';
import type { UiText } from '../core/text';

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
    levels: readonly CefrLevel[],
    selected: CefrLevel,
    onSelect: (level: CefrLevel) => void,
    onPlay: () => void,
  ): void {
    this.render([
      this.el('h1', this.text.t('app.title')),
      this.el('p', this.text.t('menu.howToPlay')),
      ...(bestScore > 0 ? [this.el('p', this.text.t('menu.bestScore', { score: bestScore }), 'muted')] : []),
      ...(levels.length > 1 ? [this.levelPicker(levels, selected, onSelect)] : []),
      this.button(this.text.t('menu.play'), onPlay),
    ]);
  }

  private levelPicker(
    levels: readonly CefrLevel[],
    selected: CefrLevel,
    onSelect: (level: CefrLevel) => void,
  ): HTMLElement {
    const group = this.el('fieldset', '', 'levels');
    group.append(this.el('legend', this.text.t('menu.level')));
    for (const level of levels) {
      const label = this.el('label', level);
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
    onPlay: () => void,
    onChangeLevel?: () => void,
  ): void {
    this.render([
      this.el('h2', this.text.t('gameOver.title')),
      this.el('p', this.text.t('gameOver.score', { score }), 'big'),
      this.el('p', this.text.t(isNewBest ? 'gameOver.newBest' : 'menu.bestScore', { score: bestScore }), 'muted'),
      this.button(this.text.t('gameOver.playAgain'), onPlay),
      ...this.changeLevelButton(onChangeLevel),
    ]);
  }

  private changeLevelButton(onChangeLevel?: () => void): HTMLElement[] {
    return onChangeLevel ? [this.button(this.text.t('gameOver.changeLevel'), onChangeLevel)] : [];
  }

  showError(messageKey: string, onChangeLevel?: () => void): void {
    this.render([this.el('p', this.text.t(messageKey)), ...this.changeLevelButton(onChangeLevel)]);
  }

  hide(): void {
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  private render(children: HTMLElement[]): void {
    const card = this.el('div', '', 'card');
    card.replaceChildren(...children);
    this.root.replaceChildren(card);
    this.root.hidden = false;
    this.root.querySelector<HTMLElement>('input:checked, button')?.focus();
  }

  private el(tag: string, content: string, className?: string): HTMLElement {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className !== undefined) node.className = className;
    return node;
  }

  private button(label: string, onClick: () => void): HTMLElement {
    const node = this.el('button', label);
    node.addEventListener('click', onClick, { once: true });
    return node;
  }
}
