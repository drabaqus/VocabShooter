import { addText } from './addText';
import { POWER_EVENT, POWERS, powerFor } from './power';
import Phaser from 'phaser';
import type { Bullet } from '../../core/bullets';
import { detectDirection } from '../../core/text';
import { FONT, HUD, LAYOUT, VIEW } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import type { LaneLayout } from '../LaneLayout';

/** The prompt word, the cannon and the bullets in flight. */
export class Field {
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly caption: Phaser.GameObjects.Text;
  private readonly cannon: Phaser.GameObjects.Image;
  private readonly bullets: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout, theme: CanvasTheme, onPromptTap: (pointer: Phaser.Input.Pointer) => void) {
    // A rounded track, because the canvas may end before the screen does.
    scene.add.graphics().setDepth(-4).fillStyle(theme.ground, 1)
      .fillRoundedRect(HUD.gap, VIEW.height - HUD.groundHeight - HUD.gap, VIEW.width - HUD.gap * 2, HUD.groundHeight, HUD.radius * 2);
    this.prompt = addText(scene, VIEW.width / 2, LAYOUT.promptY, { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: theme.prompt })
      .setOrigin(0.5);
    this.caption = addText(scene, VIEW.width / 2, LAYOUT.captionY, { fontFamily: FONT.family, fontSize: `${FONT.captionSize}px`, color: theme.text })
      .setOrigin(0.5);
    scene.add.zone(VIEW.width / 2, LAYOUT.promptY, LAYOUT.promptMaxWidth, HUD.touchSize).setInteractive().on('pointerdown', onPromptTap);
    // Keep labels above projectiles even at the bottom of the field.
    for (let i = 0; i < LAYOUT.bulletPoolSize; i++) {
      this.bullets.push(scene.add.image(0, 0, POWERS[0].bullet).setOrigin(0.5, 0).setVisible(false).setDepth(-2));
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

  setPrompt(text: string, caption = ''): void {
    this.write(this.prompt, text, LAYOUT.promptMaxWidth);
    this.write(this.caption, caption, VIEW.width - 64);
  }

  /** Shows the word that the prompt was hiding. */
  revealPrompt(text: string): void {
    this.write(this.prompt, text, LAYOUT.promptMaxWidth);
  }

  private write(label: Phaser.GameObjects.Text, text: string, maxWidth: number): void {
    label.setRTL(detectDirection(text) === 'rtl');
    label.setText(text);
    label.setScale(Math.min(1, maxWidth / Math.max(1, label.width)));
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
