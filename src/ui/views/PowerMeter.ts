import type Phaser from 'phaser';
import type { CanvasTheme } from '../../config/theme';
import { FONT, METER, VIEW } from '../../config/layout';
import { addText } from './addText';

/** On the cannon's track: how close the next power-up is, or the one at work. */
export class PowerMeter {
  private readonly label: Phaser.GameObjects.Text;
  private shown = '';

  constructor(scene: Phaser.Scene, theme: CanvasTheme, private readonly needed: number) {
    this.label = addText(scene, VIEW.width / 2, METER.y, {
      fontFamily: FONT.family, fontSize: `${FONT.meterSize}px`, color: theme.prompt, padding: { top: 6, bottom: 6 },
    }).setOrigin(0.5).setDepth(METER.depth);
  }

  update(charge: number, activeIcon: string | null): void {
    if (this.needed === 0) return;
    const next = activeIcon ?? `🎁 ${'●'.repeat(charge)}${'○'.repeat(this.needed - charge)}`;
    // Called every frame; drawing text is only worth doing when it changed.
    if (next === this.shown) return;
    this.shown = next;
    this.label.setText(next);
  }
}
