import { CARD_TIMES } from '../config/games';
import type { CardSide, PairsCard, PairsEvent, PairsGame } from '../core/pairs';
import type { UiText } from '../core/text';
import { button, el } from './dom';
import type { Menu } from './menu';

export interface PairsHooks {
  onEvent(event: PairsEvent): void;
  onQuit(): void;
}

/** Draws the card game: words on one side, their meanings on the other. */
export class PairsScreen {
  private cards = new Map<string, HTMLButtonElement>();

  constructor(private readonly menu: Menu, private readonly text: UiText, private readonly game: PairsGame, private readonly hooks: PairsHooks) {}

  showBoard(): void {
    const { board, boardNumber, boardCount } = this.game;
    this.cards = new Map();
    const table = el('div', '', 'pairs');
    table.append(this.column('word', board.words), this.column('meaning', board.meanings));
    this.menu.showScreen([
      el('p', this.text.t('pairs.board', { board: boardNumber, total: boardCount }), 'muted'),
      el('h2', this.text.t('game.pairs.about')),
      table,
    ], { actions: [button(this.text.t('pairs.quit'), 'secondary', () => this.hooks.onQuit())] });
  }

  private column(side: CardSide, cards: readonly PairsCard[]): HTMLElement {
    const list = el('div', '', 'pairs-column');
    for (const { itemId, text } of cards) {
      const node = button('', 'pair-card', () => this.tap(side, itemId));
      node.append(el('bdi', text));
      node.setAttribute('aria-pressed', 'false');
      this.cards.set(`${side}:${itemId}`, node);
      list.append(node);
    }
    return list;
  }

  private tap(side: CardSide, itemId: string): void {
    for (const event of this.game.tap(side, itemId)) {
      this.show(event);
      this.hooks.onEvent(event);
    }
  }

  private show(event: PairsEvent): void {
    switch (event.type) {
      case 'selected':
        this.unselect();
        this.card(event.side, event.itemId)?.setAttribute('aria-pressed', 'true');
        break;
      case 'matched':
        this.unselect();
        for (const side of ['word', 'meaning'] as const) {
          const node = this.card(side, event.itemId);
          node?.classList.add('matched');
          if (node) node.disabled = true;
        }
        break;
      case 'mismatched':
        this.unselect();
        this.flash([this.card('word', event.wordId), this.card('meaning', event.meaningId)]);
        break;
      case 'boardDone':
        this.whenStillOpen(() => {
          this.game.nextBoard();
          this.showBoard();
        });
        break;
    }
  }

  /** Runs after a short pause, unless the player has left the board by then. */
  whenStillOpen(then: () => void): void {
    const [card] = this.cards.values();
    setTimeout(() => {
      if (card?.isConnected) then();
    }, CARD_TIMES.boardDoneMs);
  }

  private flash(nodes: readonly (HTMLElement | undefined)[]): void {
    for (const node of nodes) {
      node?.classList.add('mismatched');
      setTimeout(() => node?.classList.remove('mismatched'), CARD_TIMES.mistakeMs);
    }
  }

  private unselect(): void {
    for (const node of this.cards.values()) node.setAttribute('aria-pressed', 'false');
  }

  private card(side: CardSide, itemId: string): HTMLButtonElement | undefined {
    return this.cards.get(`${side}:${itemId}`);
  }
}
