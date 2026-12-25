import { CARD_TIMES } from '../config/games';
import type { LettersEvent, LettersGame } from '../core/letters';
import { detectDirection, type UiText } from '../core/text';
import { button, el, whenStillShown } from './dom';
import type { Menu } from './menu';

export interface LettersHooks {
  onEvent(event: LettersEvent): void;
  onQuit(): void;
}

/** Draws the spelling game: the meaning, a slot for every letter, and the mixed letters to tap. */
export class LettersScreen {
  private slots: HTMLElement[] = [];
  private tiles: HTMLButtonElement[] = [];
  private filled = 0;

  constructor(private readonly menu: Menu, private readonly text: UiText, private readonly game: LettersGame, private readonly hooks: LettersHooks) {}

  showWord(): void {
    const { tiles, meaning, wordNumber, wordCount } = this.game;
    const dir = detectDirection(tiles.join(''));
    this.filled = 0;
    this.slots = tiles.map(() => el('span', '', 'letter-slot'));
    this.tiles = tiles.map((letter, i) => button(letter, 'letter-tile', () => this.tap(i)));
    const word = el('div', '', 'letter-slots');
    const letters = el('div', '', 'letter-tiles');
    word.dir = letters.dir = dir;
    word.append(...this.slots);
    letters.append(...this.tiles);
    this.menu.showScreen([
      el('p', this.text.t('hud.word', { word: wordNumber, total: wordCount }), 'muted'),
      el('p', this.text.t('game.letters.about'), 'small'),
      el('h2', meaning, 'letter-meaning'),
      word,
      letters,
    ], { actions: [button(this.text.t('pairs.quit'), 'secondary', () => this.hooks.onQuit())] });
  }

  /** Runs once the player has seen the finished word, unless they have left by then. */
  whenSeen(then: () => void): void {
    whenStillShown(this.slots[0], CARD_TIMES.wordDoneMs, then);
  }

  private tap(tile: number): void {
    for (const event of this.game.tap(tile)) {
      this.show(event);
      this.hooks.onEvent(event);
    }
  }

  private show(event: LettersEvent): void {
    switch (event.type) {
      case 'placed': {
        const slot = this.slots[this.filled];
        const tile = this.tiles[event.tile];
        if (slot === undefined || tile === undefined) break;
        slot.textContent = tile.textContent;
        slot.classList.add('filled');
        tile.disabled = true;
        for (const other of this.tiles) other.classList.remove('hint');
        this.filled += 1;
        break;
      }
      case 'slipped': {
        const tile = this.tiles[event.tile];
        tile?.classList.add('mismatched');
        setTimeout(() => tile?.classList.remove('mismatched'), CARD_TIMES.mistakeMs);
        if (event.hint !== null) this.tiles[event.hint]?.classList.add('hint');
        break;
      }
      case 'wordDone':
        for (const slot of this.slots) slot.classList.add('done');
        if (event.isLast) break;
        this.whenSeen(() => {
          this.game.nextWord();
          this.showWord();
        });
        break;
    }
  }
}
