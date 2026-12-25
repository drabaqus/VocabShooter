import type Phaser from 'phaser';
import { HUD, STEER_BAR } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import { paperPill } from './paperPill';

/** The bar whose knob stands where the cannon stands. */
export class SteerBar {
  private readonly knob: Phaser.GameObjects.Graphics;
  /** The ways of the knob's middle. */
  private readonly from: number;
  private readonly length: number;

  constructor(scene: Phaser.Scene, theme: CanvasTheme, left: number, y: number, width: number, private readonly laneCount: number) {
    const { height, knobRadius, inset, grips, gripGap, gripHeight } = STEER_BAR;
    paperPill(scene.add.graphics(), theme, left, y - height / 2, width, height, height / 2);
    this.from = left + inset + knobRadius;
    this.length = width - (inset + knobRadius) * 2;
    const line = scene.add.graphics().lineStyle(HUD.line, theme.edge, 1);
    line.lineBetween(this.from, y, this.from + this.length, y);
    this.knob = scene.add.graphics({ y }).fillStyle(theme.ribbon.face, 1).fillCircle(0, 0, knobRadius)
      .lineStyle(HUD.line, theme.icon, 1).strokeCircle(0, 0, knobRadius)
      .lineStyle(HUD.line, theme.edge, 1);
    for (let i = 0; i < grips; i++) {
      const x = (i - (grips - 1) / 2) * gripGap;
      this.knob.lineBetween(x, -gripHeight / 2, x, gripHeight / 2);
    }
  }

  /** Where the cannon should go for a finger at this place, in lane units. */
  laneXAt(x: number): number {
    const share = Math.min(1, Math.max(0, (x - this.from) / this.length));
    return STEER_BAR.edge + share * (this.laneCount - STEER_BAR.edge * 2);
  }

  follow(laneX: number): void {
    const share = (laneX - STEER_BAR.edge) / (this.laneCount - STEER_BAR.edge * 2);
    this.knob.setX(this.from + Math.min(1, Math.max(0, share)) * this.length);
  }
}
