import type { BackStack } from './BackStack';
import type { GameHandle } from './createGame';
import type { Menu } from './menu';

/**
 * Entering, pausing and leaving a game. The phone's back button leads from the game to the
 * pause screen, then to the start screen.
 */
export class GameFlow {
  private isPlaying = false;

  constructor(
    private readonly game: GameHandle,
    private readonly menu: Menu,
    private readonly backStack: BackStack,
    private readonly showStart: () => void,
    private readonly showPause: () => void,
  ) {
    // A call or another app must not cost the player a word.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.leave();
    });
  }

  play(): void {
    this.enter();
    this.game.play();
  }

  resume(): void {
    this.enter();
    this.game.resume();
  }

  leave(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.game.pause();
    this.backStack.back();
  }

  /** Drops the game's history entry, so back leads from the result to the start screen. */
  finish(showResult: () => void): void {
    this.isPlaying = false;
    this.backStack.back(showResult);
  }

  private enter(): void {
    this.menu.hide();
    this.isPlaying = true;
    this.backStack.assign(this.showStart, () => {
      this.isPlaying = false;
      this.game.pause();
      this.showPause();
    });
  }
}
