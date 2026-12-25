import Phaser from 'phaser';
import { CANNON, VIEW } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { POWERS, type Power } from './power';
import { TEXTURES } from './textures';

/** The sunflower with its barrel. Its parts move on their own, so it seems alive. */
export class Cannon {
  private readonly root: Phaser.GameObjects.Container;
  private readonly barrel: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    this.barrel = scene.add.image(0, CANNON.barrelY, POWERS[0].barrel);
    const petals = scene.add.image(0, 0, TEXTURES.petals);
    const face = scene.add.image(0, 0, TEXTURES.face);
    const leaves = scene.add.image(0, CANNON.leavesY, TEXTURES.leaves).setOrigin(0.5, 1);
    this.head = scene.add.container(0, CANNON.headY, [petals, face]);
    this.root = scene.add.container(VIEW.width / 2, 0, [this.barrel, this.head, leaves]).setDepth(CANNON.depth);
    const sway = { yoyo: true, repeat: -1, ease: 'Sine.InOut', duration: CANNON.swayMs };
    scene.tweens.add({ targets: petals, angle: { from: -CANNON.swayDeg, to: CANNON.swayDeg }, ...sway });
    scene.tweens.add({ targets: leaves, scaleY: { from: CANNON.leavesHeight, to: CANNON.leavesHeight * CANNON.breath }, ...sway });
  }

  setPower(power: Power): void {
    this.barrel.setTexture(power.barrel);
  }

  /** Follows core exactly, which already smooths the movement. */
  place(x: number): void {
    const half = CANNON.leavesWidth / 2;
    this.root.setX(Phaser.Math.Clamp(this.lanes.toPixelX(x), half, VIEW.width - half));
  }

  recoil(): void {
    this.scene.tweens.killTweensOf([this.barrel, this.head]);
    this.barrel.setY(CANNON.barrelY + CANNON.recoilPx).setScale(1.06, 0.94);
    this.head.setScale(1.05, 0.95);
    this.scene.tweens.add({ targets: this.barrel, y: CANNON.barrelY, scale: 1, ease: 'Sine.Out', duration: CANNON.recoilMs });
    this.scene.tweens.add({ targets: this.head, scale: 1, ease: 'Sine.Out', duration: CANNON.recoilMs });
  }
}
