import { POWER_EVENT, POWERS, powerFor } from './power';
import Phaser from 'phaser';
import type { Bullet } from '../../core/bullets';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { TEXTURES } from './textures';

/** The prompt word, the cannon and the bullets in flight. */
export class Field {
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly cannon: Phaser.GameObjects.Image;
  private readonly bullets: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    scene.add.image(0, 0, TEXTURES.garden).setOrigin(0).setDepth(-4);
    const guides = scene.add.graphics().setDepth(-3).lineStyle(3, 0x866323, 0.26);
    for (let lane = 1; lane < lanes.laneCount; lane++) {
      const x = lanes.toPixelX(lane);
      for (let y = 240; y < LAYOUT.fallBottomY; y += 28) guides.lineBetween(x, y, x, y + 14);
    }
    guides.fillStyle(0xfff0cc, 0.96);
    for (const x of [16, VIEW.width - 286]) guides.fillRoundedRect(x, 12, 270, 72, 22);
    this.prompt = scene.add
      .text(VIEW.width / 2, LAYOUT.promptY, '', { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: COLORS.promptText })
      .setOrigin(0.5);
    // Keep labels above projectiles even at the bottom of the field.
    for (let i = 0; i < LAYOUT.bulletPoolSize; i++) {
      this.bullets.push(scene.add.image(0, 0, POWERS[0].bullet).setOrigin(0.5, 0.2).setVisible(false).setDepth(-2));
    }
    this.cannon = scene.add.image(0, LAYOUT.cannonY, POWERS[0].cannon).setDepth(-2);
    scene.events.on(POWER_EVENT, this.setPower, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(POWER_EVENT, this.setPower, this));
  }

  private setPower(hitsNeeded: number): void {
    const power = powerFor(hitsNeeded);
    this.cannon.setTexture(power.cannon);
    for (const bullet of this.bullets) bullet.setTexture(power.bullet);
  }

  setPrompt(text: string): void {
    this.prompt.setRTL(detectDirection(text) === 'rtl');
    this.prompt.setText(text);
    this.prompt.setScale(Math.min(1, (VIEW.width - 64) / this.prompt.width));
  }

  /** Follows the cannon exactly; core already smooths its movement. */
  drawCannon(x: number): void {
    const half = LAYOUT.cannonWidth / 2;
    this.cannon.setX(Phaser.Math.Clamp(this.lanes.toPixelX(x), half, VIEW.width - half));
  }

  recoil(): void {
    this.scene.tweens.killTweensOf(this.cannon);
    this.cannon.setScale(1.035, 0.94).setY(LAYOUT.cannonY + LAYOUT.recoilPx);
    this.scene.tweens.add({ targets: this.cannon, scale: 1, ease: 'Sine.Out', y: LAYOUT.cannonY, duration: LAYOUT.recoilMs });
  }

  drawBullets(bullets: readonly Bullet[]): void {
    this.bullets.forEach((sprite, i) => {
      const b = bullets[i];
      sprite.setVisible(b !== undefined);
      if (b !== undefined) sprite.setPosition(this.lanes.toPixelX(b.x), this.lanes.fallY(b.y));
    });
  }
}
