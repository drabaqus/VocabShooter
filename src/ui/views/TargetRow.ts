import Phaser from 'phaser';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT, optionWidth } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { TEXTURES, type BoxTexture } from './textures';

interface Slot {
  readonly root: Phaser.GameObjects.Container;
  readonly box: Phaser.GameObjects.Image;
  readonly outline: Phaser.GameObjects.Image;
  readonly label: Phaser.GameObjects.Text;
}

/** The falling row of answer options, one per lane; each grows as it takes hits. */
export class TargetRow {
  private readonly slots: Slot[] = [];
  private readonly row: Phaser.GameObjects.Container;
  private readonly maxTextWidth: number;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    this.row = scene.add.container(0, 0);
    this.maxTextWidth = optionWidth(lanes.laneCount) - LAYOUT.targetPaddingX * 2;
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      const box = scene.add.image(0, 0, TEXTURES.target);
      const outline = scene.add.image(0, 0, TEXTURES.outline).setAlpha(0);
      const label = scene.add
        .text(0, 0, '', { fontFamily: FONT.family, fontSize: `${FONT.optionSize}px`, color: COLORS.text })
        .setOrigin(0.5);
      // Each option in its own container so it scales around its own centre.
      const root = scene.add.container(lanes.centerX(lane), 0, [box, outline, label]);
      this.slots.push({ root, box, outline, label });
      this.row.add(root);
    }
    this.setOptions([]);
  }

  setOptions(options: readonly string[]): void {
    this.slots.forEach(({ root, box, outline, label }, lane) => {
      const text = options[lane] ?? '';
      label.setRTL(detectDirection(text) === 'rtl');
      label.setText(text);
      this.fit(label);
      this.scene.tweens.killTweensOf(root);
      root.setScale(1);
      box.setTexture(TEXTURES.target);
      outline.setAlpha(0);
    });
    this.row.setVisible(options.length > 0);
  }

  setProgress(progress: number): void {
    this.row.setY(this.lanes.fallY(progress));
  }

  /** share is hits so far divided by hits needed (0..1). */
  showHit(lane: number, share: number): void {
    const slot = this.slots[lane];
    if (slot === undefined) return;
    const amount = Math.min(1, share);
    const scale = 1 + LAYOUT.targetGrowMax * amount;
    this.row.bringToTop(slot.root);
    this.scene.tweens.killTweensOf(slot.root);
    slot.root.setScale(scale + LAYOUT.hitPunchScale);
    this.scene.tweens.add({ targets: slot.root, scale, duration: LAYOUT.hitPunchMs, ease: 'Quad.Out' });
    slot.outline.setAlpha(amount);
  }

  mark(lane: number, texture: BoxTexture): void {
    this.slots[lane]?.box.setTexture(texture);
  }

  /** Long words shrink instead of overflowing their box. */
  private fit(label: Phaser.GameObjects.Text): void {
    label.setFontSize(FONT.optionSize);
    if (label.width <= this.maxTextWidth) return;
    // Text width scales with font size, so one step is enough; each resize redraws the text.
    label.setFontSize(Math.max(FONT.optionMinSize, Math.floor((FONT.optionSize * this.maxTextWidth) / label.width)));
  }
}
