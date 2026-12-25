import type Phaser from 'phaser';
import type { CanvasTheme } from '../../config/theme';
import { ICONS } from '../../config/icons';
import { FONT, METER } from '../../config/layout';
import { addText } from './addText';
import { iconTexture, TEXTURES } from './textures';

/** Beside the prompt: a present that fills up with right answers and opens for the power-up at work. */
export class PowerMeter {
  private readonly lid: Phaser.GameObjects.Image;
  private readonly present: Phaser.GameObjects.Container;
  private readonly dots: Phaser.GameObjects.Text;
  private readonly power: Phaser.GameObjects.Image;
  private shown = '';

  constructor(private readonly scene: Phaser.Scene, theme: CanvasTheme, private readonly needed: number) {
    const style = { fontFamily: FONT.family, fontSize: `${FONT.meterSize}px`, color: theme.prompt, padding: { top: 6, bottom: 6 } };
    this.lid = scene.add.image(0, METER.lidY, TEXTURES.giftLid);
    this.power = scene.add.image(0, METER.powerY, TEXTURES.giftLid).setVisible(false);
    this.present = scene.add.container(0, 0, [scene.add.image(0, 0, TEXTURES.giftBox), this.lid, this.power]);
    this.dots = addText(scene, 0, METER.dotsY, style).setOrigin(0.5);
    scene.add.container(METER.x, METER.y, [this.present, this.dots]).setDepth(METER.depth).setVisible(needed > 0);
  }

  update(charge: number, activeIcon: string | null): void {
    if (this.needed === 0) return;
    const next = activeIcon ?? `${'●'.repeat(charge)}${'○'.repeat(this.needed - charge)}`;
    // Called every frame; drawing text is only worth doing when it changed.
    if (next === this.shown) return;
    const isFirst = this.shown === '';
    this.shown = next;
    const isOpen = activeIcon !== null;
    this.power.setVisible(isOpen);
    if (activeIcon !== null) this.power.setTexture(iconTexture(ICONS[activeIcon] ?? ''));
    this.dots.setText(isOpen ? '' : next);
    this.scene.tweens.add({ targets: this.lid, y: METER.lidY - (isOpen ? METER.openPx : 0), angle: isOpen ? METER.openDeg : 0, duration: METER.moveMs, ease: 'Back.Out' });
    if (!isFirst && charge > 0) this.scene.tweens.add({ targets: this.present, scale: { from: METER.joltScale, to: 1 }, duration: METER.moveMs, ease: 'Back.Out' });
  }
}
