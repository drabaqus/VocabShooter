import { addText } from './addText';
import { Cannon } from './Cannon';
import { paperRibbon } from './paperPill';
import { iconTexture } from './textures';
import { POWER_EVENT, POWERS, powerFor } from './power';
import Phaser from 'phaser';
import type { Bullet } from '../../core/bullets';
import { detectDirection } from '../../core/text';
import { ICONS } from '../../config/icons';
import { FONT, HUD, LAYOUT, VIEW } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import type { LaneLayout } from '../LaneLayout';

/** The prompt word, the cannon and the bullets in flight. */
export class Field {
  private readonly ribbon: Phaser.GameObjects.Graphics;
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly caption: Phaser.GameObjects.Text;
  /** Shown instead of a prompt that is only an icon, such as the one of a word that is heard. */
  private readonly promptIcon: Phaser.GameObjects.Image;
  private readonly cannon: Cannon;
  private readonly bullets: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, private readonly lanes: LaneLayout, private readonly theme: CanvasTheme, onPromptTap: (pointer: Phaser.Input.Pointer) => void) {
    this.ribbon = scene.add.graphics();
    this.prompt = addText(scene, VIEW.width / 2, LAYOUT.promptY, { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: theme.ribbon.text, padding: { top: 6, bottom: 6 } })
      .setOrigin(0.5);
    this.caption = addText(scene, VIEW.width / 2, LAYOUT.captionY, { fontFamily: FONT.family, fontSize: `${FONT.captionSize}px`, color: theme.text })
      .setOrigin(0.5);
    this.promptIcon = scene.add.image(VIEW.width / 2, LAYOUT.promptY, iconTexture('speaker')).setVisible(false);
    scene.add.zone(VIEW.width / 2, LAYOUT.promptY, LAYOUT.promptMaxWidth, HUD.touchSize).setInteractive().on('pointerdown', onPromptTap);
    // Keep labels above projectiles even at the bottom of the field.
    for (let i = 0; i < LAYOUT.bulletPoolSize; i++) {
      this.bullets.push(scene.add.image(0, 0, POWERS[0].bullet).setOrigin(0.5, 0).setVisible(false).setDepth(-2));
    }
    this.cannon = new Cannon(scene, lanes);
    scene.events.on(POWER_EVENT, this.setPower, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(POWER_EVENT, this.setPower, this));
  }

  private setPower(hitsNeeded: number): void {
    const power = powerFor(hitsNeeded);
    this.cannon.setPower(power);
    for (const bullet of this.bullets) bullet.setTexture(power.bullet);
  }

  setPrompt(text: string, caption = ''): void {
    const icon = ICONS[text];
    this.promptIcon.setVisible(icon !== undefined);
    if (icon !== undefined) this.promptIcon.setTexture(iconTexture(icon));
    this.writePrompt(icon === undefined ? text : '');
    this.write(this.caption, caption, VIEW.width - 64);
  }

  /** Shows the word that the prompt was hiding. */
  revealPrompt(text: string): void {
    this.promptIcon.setVisible(false);
    this.writePrompt(text);
  }

  private writePrompt(text: string): void {
    this.write(this.prompt, text, LAYOUT.promptMaxWidth);
    paperRibbon(this.ribbon, this.theme, VIEW.width / 2, LAYOUT.promptY, this.prompt.displayWidth);
  }

  private write(label: Phaser.GameObjects.Text, text: string, maxWidth: number): void {
    label.setRTL(detectDirection(text) === 'rtl');
    label.setText(text);
    label.setScale(Math.min(1, maxWidth / Math.max(1, label.width)));
  }

  drawCannon(x: number): void {
    this.cannon.place(x);
  }

  recoil(): void {
    this.cannon.recoil();
  }

  drawBullets(bullets: readonly Bullet[]): void {
    this.bullets.forEach((sprite, i) => {
      const b = bullets[i];
      sprite.setVisible(b !== undefined);
      if (b !== undefined) sprite.setPosition(this.lanes.toPixelX(b.x), this.lanes.fallY(b.y));
    });
  }
}
