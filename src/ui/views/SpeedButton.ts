import Phaser from 'phaser';
import { LAYOUT, SPEED_BUTTON } from '../../config/layout';
import { SPEEDS, type GameSpeed } from '../../config/game';
import { ICONS } from '../../config/icons';
import type { CanvasTheme } from '../../config/theme';
import { paperPill } from './paperPill';
import { iconTexture } from './textures';

const picture = (speed: GameSpeed): string => iconTexture(ICONS[SPEEDS[speed].icon] ?? '');

/** Between the score and the round: an animal as fast as the game. A tap brings the next one. */
export class SpeedButton {
  private readonly animal: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, theme: CanvasTheme, speed: GameSpeed, onTap: (pointer: Phaser.Input.Pointer) => void) {
    const { x, width, height, touchHeight, radius } = SPEED_BUTTON;
    const y = LAYOUT.hudY;
    paperPill(scene.add.graphics(), theme, x - width / 2, y - height / 2, width, height, radius);
    this.animal = scene.add.image(x, y, picture(speed));
    scene.add.zone(x, y, width, touchHeight).setInteractive().on('pointerdown', onTap);
  }

  show(speed: GameSpeed): void {
    this.animal.setTexture(picture(speed));
  }
}
