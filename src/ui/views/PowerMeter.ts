import type Phaser from 'phaser';
import type { CanvasTheme } from '../../config/theme';
import { FONT, METER } from '../../config/layout';
import { addText } from './addText';

/** Beside the prompt: how close the next power-up is, or the one at work. */
export class PowerMeter {
  private readonly label: Phaser.GameObjects.Text;
  private shown = '';

  constructor(scene: Phaser.Scene, theme: CanvasTheme, private readonly needed: number) {
    this.label = addText(scene, METER.x, METER.y, {
      fontFamily: FONT.family, fontSize: `${FONT.meterSize}px`, color: theme.prompt, align: 'center', padding: { top: 6, bottom: 6 },
    }).setOrigin(0.5).setDepth(METER.depth);
  }

  update(charge: number, activeIcon: string | null): void {
    if (this.needed === 0) return;
    const next = activeIcon ?? `🎁\n${'●'.repeat(charge)}${'○'.repeat(this.needed - charge)}`;
    // Called every frame; drawing text is only worth doing when it changed.
    if (next === this.shown) return;
    this.shown = next;
    this.label.setText(next);
  }
}
