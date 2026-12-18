import Phaser from 'phaser';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';

/** Static lanes, the prompt word, the cannon and its bullet. */
export class Field {
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly cannon: Phaser.GameObjects.Triangle;
  private readonly bullet: Phaser.GameObjects.Arc;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    const g = scene.add.graphics();
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      g.fillStyle(lane % 2 === 0 ? COLORS.lane : COLORS.background, 1);
      g.fillRect(lane * lanes.laneWidth, LAYOUT.fallTopY - LAYOUT.targetHeight, lanes.laneWidth, VIEW.height);
      if (lane > 0) {
        g.fillStyle(COLORS.laneDivider, 1);
        g.fillRect(lane * lanes.laneWidth, LAYOUT.fallTopY - LAYOUT.targetHeight, LAYOUT.laneDividerWidth, VIEW.height);
      }
    }
    this.prompt = scene.add
      .text(VIEW.width / 2, LAYOUT.promptY, '', { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: COLORS.promptText })
      .setOrigin(0.5);
    this.cannon = scene.add.triangle(lanes.centerX(1), LAYOUT.cannonY, 0, 60, 40, 0, 80, 60, COLORS.cannon);
    this.bullet = scene.add.circle(0, 0, LAYOUT.bulletRadius, COLORS.bullet).setVisible(false);
  }

  setPrompt(text: string): void {
    this.prompt.setRTL(detectDirection(text) === 'rtl');
    this.prompt.setText(text);
  }

  fire(lane: number, targetY: number): void {
    const x = this.lanes.centerX(lane);
    this.cannon.setX(x);
    this.bullet.setPosition(x, LAYOUT.cannonY).setVisible(true);
    this.scene.tweens.killTweensOf(this.bullet);
    this.scene.tweens.add({
      targets: this.bullet,
      y: targetY,
      duration: LAYOUT.bulletFlightMs,
      onComplete: () => this.bullet.setVisible(false),
    });
  }
}
