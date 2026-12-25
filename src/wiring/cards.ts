import { CARD_GAMES, type CardGameId } from '../config/games';
import type { SoundId } from '../config/sounds';
import type { WordLibrary } from '../content';
import { canSpell, LettersGame, PairsGame, pickLetterWords, pickPairs, type CardGameOver, type LettersEvent, type PairsEvent, type Rng, type UiText, type WordItem } from '../core';
import type { ProgressService, RoundLog } from '../services';
import { LettersScreen } from '../ui/LettersScreen';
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
  onGameOver(result: CardGameOver): void;
}

interface CardGame {
  /** Whether the game can ask this word. */
  suits(item: WordItem): boolean;
  start(deps: CardDeps): void;
}

function startPairs(deps: CardDeps): void {
  const { menu, text, library, progress, round, rng } = deps;
  const { rules } = CARD_GAMES.pairs;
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

function startLetters(deps: CardDeps): void {
  const { menu, text, library, progress, round, rng } = deps;
  const { rules } = CARD_GAMES.letters;
  const game = new LettersGame(pickLetterWords(library.allWords(), progress, text.lang, rules, rng), text.lang, rules, rng);
  const onEvent = (event: LettersEvent): void => {
    switch (event.type) {
      case 'placed':
        deps.playSound('hit');
        break;
      case 'slipped':
        deps.playSound('wrong');
        break;
      case 'wordDone':
        if (event.isKnown) deps.playSound('correct');
        deps.sayItem(event.itemId);
        round.record(event.itemId, event.isKnown);
        break;
      case 'gameOver':
        screen.whenSeen(() => deps.onGameOver(event));
        break;
    }
  };
  const screen = new LettersScreen(menu, text, game, { onQuit: () => deps.onQuit(), onEvent });
  screen.showWord();
}

/** How each card game starts; it passes its answers on to the word memory. */
export const cardGames: Readonly<Record<CardGameId, CardGame>> = {
  pairs: { suits: () => true, start: startPairs },
  letters: { suits: (item) => canSpell(item, CARD_GAMES.letters.rules), start: startLetters },
};
