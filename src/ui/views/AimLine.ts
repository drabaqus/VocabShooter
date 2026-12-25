import type Phaser from 'phaser';
import { AIM, LAYOUT } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { TEXTURES } from './textures';

/** Dots from the cannon to what it would hit, so the player sees where the next shot goes. */
export class AimLine {
  private readonly dots: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    for (let i = 0; i < AIM.dots; i++) this.dots.push(scene.add.image(0, 0, TEXTURES.aimDot).setDepth(AIM.depth).setVisible(false));
  }

  /** Ends at the row when the shot would hit an option, and is weaker over a gap. */
  draw(x: number, rowY: number, isOnTarget: boolean, isShown: boolean): void {
    const end = rowY + LAYOUT.targetHeight / 2;
    this.dots.forEach((dot, i) => {
      const y = AIM.startY - i * AIM.gapPx;
      dot.setVisible(isShown && y > end).setPosition(this.lanes.toPixelX(x), y).setAlpha(isOnTarget ? AIM.alpha : AIM.weakAlpha);
    });
  }
}
