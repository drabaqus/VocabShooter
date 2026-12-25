import Phaser from 'phaser';
import { FONT, LAYOUT, SPEED_BUTTON } from '../../config/layout';
import { SPEEDS, type GameSpeed } from '../../config/game';
import type { CanvasTheme } from '../../config/theme';
import { addText } from './addText';

/** Between the score and the round: an animal as fast as the game. A tap brings the next one. */
export class SpeedButton {
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, theme: CanvasTheme, speed: GameSpeed, onTap: (pointer: Phaser.Input.Pointer) => void) {
    const { x, width, height, touchHeight, radius, line } = SPEED_BUTTON;
    const y = LAYOUT.hudY;
    scene.add.graphics().fillStyle(theme.pill, 1).fillRoundedRect(x - width / 2, y - height / 2, width, height, radius)
      .lineStyle(line, theme.icon, 1).strokeRoundedRect(x - width / 2, y - height / 2, width, height, radius);
    this.label = addText(scene, x, y, { fontFamily: FONT.family, fontSize: `${FONT.speedSize}px`, color: theme.text, padding: { top: 6, bottom: 6 } }).setOrigin(0.5);
    this.show(speed);
    scene.add.zone(x, y, width, touchHeight).setInteractive().on('pointerdown', onTap);
  }

  show(speed: GameSpeed): void {
    this.label.setText(SPEEDS[speed].icon);
  }
}
