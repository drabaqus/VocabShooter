import type Phaser from 'phaser';
import { BUTTERFLY } from '../../config/layout';
import { TEXTURES } from './textures';

/** Carries one option. It hangs on the option's own container, so it follows and grows with it. */
export class Butterfly {
  readonly root: Phaser.GameObjects.Container;
  private readonly wings: readonly Phaser.GameObjects.Image[];
  private isHolding = true;

  constructor(private readonly scene: Phaser.Scene, private readonly index: number) {
    const left = scene.add.image(-BUTTERFLY.wingX, 0, TEXTURES.wingLeft).setOrigin(1, BUTTERFLY.wingPivot);
    const right = scene.add.image(BUTTERFLY.wingX, 0, TEXTURES.wingRight).setOrigin(0, BUTTERFLY.wingPivot);
    this.wings = [left, right];
    this.root = scene.add.container(0, BUTTERFLY.y, [left, right, scene.add.image(0, 0, TEXTURES.butterfly)]);
  }

  /** Back at its option, for the next question. */
  arrive(isShown: boolean): void {
    this.scene.tweens.killTweensOf(this.root);
    this.isHolding = true;
    this.root.setPosition(0, BUTTERFLY.y).setAngle(0).setAlpha(1).setVisible(isShown);
  }

  flap(timeMs: number): void {
    const beat = Math.sin(timeMs / (this.isHolding ? BUTTERFLY.beatMs : BUTTERFLY.fleeBeatMs) + this.index * 2);
    for (const wing of this.wings) wing.scaleX = 1 - BUTTERFLY.fold * (0.5 + beat / 2);
    if (this.isHolding) this.root.y = BUTTERFLY.y + beat * BUTTERFLY.bobPx;
  }

  /** Its option broke, or a boss came. */
  flee(): void {
    if (!this.root.visible || !this.isHolding) return;
    this.isHolding = false;
    const side = this.index % 2 === 0 ? -1 : 1;
    this.scene.tweens.add({
      targets: this.root, x: side * BUTTERFLY.fleeX, y: BUTTERFLY.y - BUTTERFLY.fleeY, angle: side * BUTTERFLY.fleeDeg, alpha: 0,
      duration: BUTTERFLY.fleeMs, ease: 'Sine.In', onComplete: () => this.root.setVisible(false),
    });
  }
}
