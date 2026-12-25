import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import type { CanvasTheme } from '../../config/theme';
import { BOSS, COLORS, FONT, VIEW } from '../../config/layout';
import { addText } from './addText';
import { bossTexture, TURNING_BOSSES } from './bossPictures';
import { iconTexture } from './textures';

/** The monster of a round; it rides on the falling options during the last questions, or a whole battle. */
export class Boss {
  private readonly root: Phaser.GameObjects.Container;
  private readonly picture: Phaser.GameObjects.Container;
  /** The boss itself, behind it the part that turns, if it has one. */
  private readonly parts: readonly Phaser.GameObjects.Image[];
  private readonly shield: Phaser.GameObjects.Arc;
  private readonly hearts: Phaser.GameObjects.Text;
  private readonly icon: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene, private readonly text: UiText, theme: CanvasTheme, id: string) {
    const turning = TURNING_BOSSES[id];
    const blades = turning === undefined ? [] : [scene.add.image(0, BOSS.bladesY, turning.blades)];
    for (const part of blades) scene.tweens.add({ targets: part, angle: 360, duration: BOSS.turnMs, repeat: -1 });
    this.parts = [...blades, scene.add.image(0, 0, bossTexture(id))];
    this.picture = scene.add.container(0, 0, [...this.parts]);
    this.shield = scene.add.circle(0, 0, BOSS.shieldRadius, COLORS.shield, 0.22).setStrokeStyle(BOSS.shieldLine, COLORS.shield).setVisible(false);
    this.icon = scene.add.image(BOSS.heartsX, 0, iconTexture('heart')).setOrigin(0, 0.5);
    this.hearts = addText(scene, BOSS.heartsX + BOSS.iconSize + BOSS.iconGap, 0, { fontFamily: FONT.family, fontSize: `${FONT.hudSize}px`, fontStyle: 'bold', color: theme.text, padding: { top: 6, bottom: 6 } }).setOrigin(0, 0.5);
    this.root = scene.add.container(VIEW.width / 2, 0, [this.picture, this.shield, this.icon, this.hearts]).setDepth(BOSS.depth).setVisible(false);
  }

  appear(health: number, shield: number): void {
    this.show(health, shield);
    this.picture.setScale(0);
    this.root.setVisible(true);
    this.scene.tweens.add({ targets: this.picture, scale: 1, duration: BOSS.appearMs, ease: 'Back.Out' });
  }

  follow(rowY: number): void {
    this.root.setY(rowY - BOSS.aboveRow);
  }

  /** The shield changed; the boss itself is unharmed. */
  setShield(health: number, shield: number): void {
    this.show(health, shield);
    this.scene.tweens.add({ targets: this.shield, scale: { from: 1.15, to: 1 }, duration: BOSS.appearMs, ease: 'Back.Out' });
  }

  takeHit(health: number): void {
    this.show(health, 0);
    for (const part of this.parts) part.setTintFill(0xffffff);
    this.scene.time.delayedCall(BOSS.flashMs, () => this.parts.forEach((part) => part.clearTint()));
    if (health > 0) {
      this.scene.tweens.add({ targets: this.picture, x: { from: -BOSS.shakePx, to: 0 }, ease: 'Elastic.Out', duration: BOSS.shakeMs });
      return;
    }
    this.scene.tweens.add({ targets: this.picture, scale: 0, angle: 360, duration: BOSS.defeatMs, ease: 'Back.In', onComplete: () => this.root.setVisible(false) });
  }

  private show(health: number, shield: number): void {
    this.shield.setVisible(shield > 0);
    this.icon.setTexture(iconTexture(shield > 0 ? 'shield' : 'heart'));
    this.hearts.setText(this.text.t('hud.count', { count: shield > 0 ? shield : health }));
  }
}
