import Phaser from 'phaser';
import { COLORS, VIEW } from '../config/layout';
import { GameScene, GAME_SCENE_KEY, type GameSceneDeps } from './GameScene';

export interface GameHandle {
  /** Starts a fresh run (also restarts after game over). */
  play(): void;
}

export function createGame(parent: HTMLElement, deps: GameSceneDeps): GameHandle {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW.width,
    height: VIEW.height,
    backgroundColor: COLORS.background,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    scene: [],
  });
  game.scene.add(GAME_SCENE_KEY, new GameScene(deps), false);

  return {
    play() {
      // SceneManager.start restarts a running or paused scene.
      game.scene.start(GAME_SCENE_KEY);
    },
  };
}
