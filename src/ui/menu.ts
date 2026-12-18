import type { UiText } from '../core/text';

/** DOM overlay for screens that are mostly text; real HTML gives free RTL layout and accessibility. */
export class Menu {
  private readonly root: HTMLElement;

  constructor(host: HTMLElement, private readonly text: UiText) {
    this.root = document.createElement('div');
    this.root.className = 'menu';
    host.appendChild(this.root);
  }

  showStart(bestScore: number, onPlay: () => void): void {
    this.render([
      this.el('h1', this.text.t('app.title')),
      this.el('p', this.text.t('menu.howToPlay')),
      ...(bestScore > 0 ? [this.el('p', this.text.t('menu.bestScore', { score: bestScore }), 'muted')] : []),
      this.button(this.text.t('menu.play'), onPlay),
    ]);
  }

  showGameOver(score: number, bestScore: number, isNewBest: boolean, onPlay: () => void): void {
    this.render([
      this.el('h2', this.text.t('gameOver.title')),
      this.el('p', this.text.t('gameOver.score', { score }), 'big'),
      this.el('p', this.text.t(isNewBest ? 'gameOver.newBest' : 'menu.bestScore', { score: bestScore }), 'muted'),
      this.button(this.text.t('gameOver.playAgain'), onPlay),
    ]);
  }

  showError(messageKey: string): void {
    this.render([this.el('p', this.text.t(messageKey))]);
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
    this.root.querySelector('button')?.focus();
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
