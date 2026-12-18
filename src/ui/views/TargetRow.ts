import Phaser from 'phaser';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';

/** The falling row of answer options, one per lane; each grows as it takes hits. */
export class TargetRow {
  private readonly slots: Phaser.GameObjects.Container[] = [];
  private readonly boxes: Phaser.GameObjects.Graphics[] = [];
  private readonly outlines: Phaser.GameObjects.Graphics[] = [];
  private readonly labels: Phaser.GameObjects.Text[] = [];
  private readonly row: Phaser.GameObjects.Container;
  private readonly boxWidth: number;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    this.row = scene.add.container(0, 0);
    // Leave room to grow so a fully hit option still stays inside its own lane.
    this.boxWidth = (lanes.laneWidth - LAYOUT.targetPaddingX * 2) / (1 + LAYOUT.targetGrowMax);
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      const box = scene.add.graphics();
      const outline = scene.add.graphics();
      const label = scene.add
        .text(0, 0, '', { fontFamily: FONT.family, fontSize: `${FONT.optionSize}px`, color: COLORS.text })
        .setOrigin(0.5);
      // Each option in its own container so it scales around its own centre.
      const slot = scene.add.container(lanes.centerX(lane), 0, [box, outline, label]);
      this.slots.push(slot);
      this.boxes.push(box);
      this.outlines.push(outline);
      this.labels.push(label);
      this.row.add(slot);
    }
    this.setOptions([]);
  }

  setOptions(options: readonly string[]): void {
    this.labels.forEach((label, lane) => {
      const text = options[lane] ?? '';
      label.setRTL(detectDirection(text) === 'rtl');
      label.setText(text);
      this.fit(label);
    });
    this.slots.forEach((slot, lane) => {
      this.scene.tweens.killTweensOf(slot);
      slot.setScale(1);
      this.paint(lane, COLORS.target);
      this.outlines[lane]?.clear();
    });
    this.row.setVisible(options.length > 0);
  }

  setProgress(progress: number): void {
    this.row.setY(this.lanes.fallY(progress));
  }

  /** share is hits so far divided by hits needed (0..1). */
  showHit(lane: number, share: number): void {
    const slot = this.slots[lane];
    const outline = this.outlines[lane];
    if (slot === undefined || outline === undefined) return;
    const scale = 1 + LAYOUT.targetGrowMax * Math.min(1, share);
    this.row.bringToTop(slot);
    this.scene.tweens.killTweensOf(slot);
    slot.setScale(scale + LAYOUT.hitPunchScale);
    this.scene.tweens.add({ targets: slot, scale, duration: LAYOUT.hitPunchMs, ease: 'Quad.Out' });
    outline.clear();
    outline.lineStyle(LAYOUT.hitOutlineWidth, COLORS.hitOutline, Math.min(1, share));
    outline.strokeRoundedRect(-this.boxWidth / 2, -LAYOUT.targetHeight / 2, this.boxWidth, LAYOUT.targetHeight, LAYOUT.targetCornerRadius);
  }

  mark(lane: number, color: number): void {
    this.paint(lane, color);
  }

  private paint(lane: number, color: number): void {
    const box = this.boxes[lane];
    if (box === undefined) return;
    const h = LAYOUT.targetHeight;
    box.clear();
    box.fillStyle(color, 1);
    box.fillRoundedRect(-this.boxWidth / 2, -h / 2, this.boxWidth, h, LAYOUT.targetCornerRadius);
  }

  /** Long words shrink instead of overflowing their box. */
  private fit(label: Phaser.GameObjects.Text): void {
    let size: number = FONT.optionSize;
    label.setFontSize(size);
    const max = this.boxWidth - LAYOUT.targetPaddingX * 2;
    while (label.width > max && size > FONT.optionMinSize) {
      size -= 2;
      label.setFontSize(size);
    }
  }
}
