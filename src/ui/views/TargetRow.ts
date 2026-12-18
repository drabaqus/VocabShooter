import Phaser from 'phaser';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';

/** The falling row of answer options, one per lane. */
export class TargetRow {
  private readonly boxes: Phaser.GameObjects.Graphics[] = [];
  private readonly labels: Phaser.GameObjects.Text[] = [];
  private readonly container: Phaser.GameObjects.Container;
  private readonly boxWidth: number;

  constructor(scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    this.container = scene.add.container(0, 0);
    this.boxWidth = lanes.laneWidth - LAYOUT.targetPaddingX * 2;
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      const box = scene.add.graphics();
      const label = scene.add
        .text(lanes.centerX(lane), 0, '', { fontFamily: FONT.family, fontSize: `${FONT.optionSize}px`, color: COLORS.text })
        .setOrigin(0.5);
      this.boxes.push(box);
      this.labels.push(label);
      this.container.add([box, label]);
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
    this.colorAll(COLORS.target);
    this.container.setVisible(options.length > 0);
  }

  setProgress(progress: number): void {
    this.container.setY(this.lanes.fallY(progress));
  }

  mark(lane: number, color: number): void {
    const box = this.boxes[lane];
    if (box !== undefined) this.paint(box, lane, color);
  }

  colorAll(color: number): void {
    this.boxes.forEach((box, lane) => this.paint(box, lane, color));
  }

  private paint(box: Phaser.GameObjects.Graphics, lane: number, color: number): void {
    const h = LAYOUT.targetHeight;
    box.clear();
    box.fillStyle(color, 1);
    box.fillRoundedRect(this.lanes.centerX(lane) - this.boxWidth / 2, -h / 2, this.boxWidth, h, LAYOUT.targetCornerRadius);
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
