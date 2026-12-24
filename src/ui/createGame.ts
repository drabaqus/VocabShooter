import Phaser from 'phaser';
import { VIEW } from '../config/layout';
import { GameScene, GAME_SCENE_KEY, type GameSceneDeps } from './GameScene';

export interface GameHandle {
  /** Starts a fresh run (also restarts after game over). */
  play(): void;
  pause(): void;
  resume(): void;
}

export function createGame(parent: HTMLElement, deps: GameSceneDeps): GameHandle {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW.width,
    height: VIEW.height,
    // The page behind shows the theme's background, also around the canvas.
    transparent: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    // Sound goes through AudioService, so Phaser's own audio system would only cost start-up time.
    audio: { noAudio: true },
    render: { powerPreference: 'high-performance' },
    scene: [],
  });
  game.scene.add(GAME_SCENE_KEY, new GameScene(deps), false);

  return {
    play() {
      // SceneManager.start restarts a running or paused scene.
      game.scene.start(GAME_SCENE_KEY);
    },
    pause: () => void game.scene.pause(GAME_SCENE_KEY),
    resume: () => void game.scene.resume(GAME_SCENE_KEY),
  };
}
