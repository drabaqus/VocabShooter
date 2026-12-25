import Phaser from 'phaser';
import { optionWidth, VIEW } from '../config/layout';
import { createTextures } from './views/textures';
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
    input: { activePointers: 3 },
    // Sound goes through AudioService, so Phaser's own audio system would only cost start-up time.
    audio: { noAudio: true },
    render: { powerPreference: 'high-performance' },
    scene: [],
  });
  const scene = new GameScene(deps);
  game.scene.add(GAME_SCENE_KEY, scene, false);
  let isPaused = false;
  let starts = 0;

  return {
    play() {
      isPaused = false;
      starts += 1;
      const thisStart = starts;
      const start = (): void => {
        // The player may have left or started again while the pictures were loading.
        if (thisStart !== starts) return;
        if (isPaused) scene.events.once(Phaser.Scenes.Events.CREATE, () => game.scene.pause(GAME_SCENE_KEY));
        // SceneManager.start restarts a running or paused scene.
        game.scene.start(GAME_SCENE_KEY);
      };
      // A game without some of its pictures is better than none.
      createTextures(game.textures, optionWidth(deps.laneCount), deps.theme(), deps.cannonSkin()).then(start, start);
    },
    pause() {
      isPaused = true;
      game.scene.pause(GAME_SCENE_KEY);
    },
    resume() {
      isPaused = false;
      game.scene.resume(GAME_SCENE_KEY);
    },
  };
}
