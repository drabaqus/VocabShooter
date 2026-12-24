import Phaser from 'phaser';
import type { Bullet } from '../../core/bullets';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { TEXTURES } from './textures';

/** Static lanes, the prompt word, the cannon and the bullets in flight. */
export class Field {
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly cannon: Phaser.GameObjects.Image;
  private readonly bullets: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    const top = LAYOUT.fallTopY - LAYOUT.targetHeight;
    const height = VIEW.height - top;
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      const left = lane * lanes.laneWidth;
      const color = lane % 2 === 0 ? COLORS.lane : COLORS.background;
      scene.add.rectangle(left, top, lanes.laneWidth, height, color).setOrigin(0);
      if (lane > 0) scene.add.rectangle(left, top, LAYOUT.laneDividerWidth, height, COLORS.laneDivider).setOrigin(0);
    }
    this.prompt = scene.add
      .text(VIEW.width / 2, LAYOUT.promptY, '', { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: COLORS.promptText })
      .setOrigin(0.5);
    // Depth 1 keeps bullets and cannon above the falling options.
    for (let i = 0; i < LAYOUT.bulletPoolSize; i++) {
      this.bullets.push(scene.add.image(0, 0, TEXTURES.bullet).setVisible(false).setDepth(1));
    }
    this.cannon = scene.add.image(0, LAYOUT.cannonY, TEXTURES.cannon).setDepth(1);
  }

  setPrompt(text: string): void {
    this.prompt.setRTL(detectDirection(text) === 'rtl');
    this.prompt.setText(text);
  }

  /** Follows the cannon exactly; core already smooths its movement. */
  drawCannon(x: number): void {
    const half = LAYOUT.cannonWidth / 2;
    this.cannon.setX(Phaser.Math.Clamp(this.lanes.toPixelX(x), half, VIEW.width - half));
  }

  recoil(): void {
    this.scene.tweens.killTweensOf(this.cannon);
    this.cannon.setY(LAYOUT.cannonY + LAYOUT.recoilPx);
    this.scene.tweens.add({ targets: this.cannon, y: LAYOUT.cannonY, duration: LAYOUT.recoilMs });
  }

  drawBullets(bullets: readonly Bullet[]): void {
    this.bullets.forEach((sprite, i) => {
      const b = bullets[i];
      sprite.setVisible(b !== undefined);
      if (b !== undefined) sprite.setPosition(this.lanes.toPixelX(b.x), this.lanes.fallY(b.y));
    });
  }
}
