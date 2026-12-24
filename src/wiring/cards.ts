import { CARD_GAMES, type CardGameId } from '../config/games';
import type { SoundId } from '../config/sounds';
import type { WordLibrary } from '../content';
import { PairsGame, pickPairs, type PairsEvent, type Rng, type UiText } from '../core';
import type { ProgressService, RoundLog } from '../services';
import type { Menu } from '../ui/menu';
import { PairsScreen } from '../ui/PairsScreen';

export interface CardDeps {
  readonly menu: Menu;
  readonly text: UiText;
  readonly library: WordLibrary;
  readonly progress: ProgressService;
  readonly round: RoundLog;
  readonly rng: Rng;
  playSound(id: SoundId): void;
  /** Says a word when the sound is on. */
  sayItem(itemId: string): void;
  onQuit(): void;
  onGameOver(result: Extract<PairsEvent, { type: 'gameOver' }>): void;
}

/** Starts a card game and passes its answers on to the word memory. */
export function startCards(id: CardGameId, deps: CardDeps): void {
  const { menu, text, library, progress, round, rng } = deps;
  const { rules } = CARD_GAMES[id];
  const game = new PairsGame(pickPairs(library.allWords(), progress, text.lang, rules, rng), text.lang, rules, rng);
  const onEvent = (event: PairsEvent): void => {
    switch (event.type) {
      case 'selected':
        if (event.side === 'word') deps.sayItem(event.itemId);
        break;
      case 'matched':
        deps.playSound('correct');
        if (event.proof === 'known') round.record(event.itemId, true);
        break;
      case 'mismatched':
        deps.playSound('wrong');
        if (event.isFirst) round.record(event.wordId, false);
        break;
      case 'gameOver':
        screen.whenStillOpen(() => deps.onGameOver(event));
        break;
    }
  };
  const screen = new PairsScreen(menu, text, game, { onQuit: () => deps.onQuit(), onEvent });
  screen.showBoard();
}
