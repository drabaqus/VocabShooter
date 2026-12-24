import Phaser from 'phaser';
import { SHATTER } from '../../config/layout';
import { shardFrame, type BoxTexture } from './textures';

/** Pieces of a broken option falling away. One option breaks at a time, so one set is reused. */
export class Shatter {
  private readonly shards: Phaser.GameObjects.Image[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly boxWidth: number, private readonly boxHeight: number) {
    for (let i = 0; i < SHATTER.columns * SHATTER.rows; i++) {
      this.shards.push(scene.add.image(0, 0, '').setVisible(false).setDepth(SHATTER.depth));
    }
  }

  play(x: number, y: number, scale: number, texture: BoxTexture): void {
    const width = (this.boxWidth * scale) / SHATTER.columns;
    const height = (this.boxHeight * scale) / SHATTER.rows;
    this.shards.forEach((shard, i) => {
      // -1 at the left edge to 1 at the right, so pieces fly apart from the middle.
      const side = ((i % SHATTER.columns) / (SHATTER.columns - 1)) * 2 - 1;
      const row = Math.floor(i / SHATTER.columns);
      const startX = x + (side * width * (SHATTER.columns - 1)) / 2;
      const startY = y + (row - (SHATTER.rows - 1) / 2) * height;
      this.scene.tweens.killTweensOf(shard);
      shard.setTexture(texture, shardFrame(i)).setPosition(startX, startY).setScale(scale).setAngle(0).setAlpha(1).setVisible(true);
      this.scene.tweens.add({ targets: shard, x: startX + side * SHATTER.spreadPx, scale: 0.28, ease: 'Quad.Out', angle: side * SHATTER.spinDeg + (row === 0 ? -1 : 1) * SHATTER.rowSpinDeg, duration: SHATTER.ms });
      this.scene.tweens.add({
        targets: shard,
        y: { value: startY + SHATTER.fallPx, ease: 'Back.In' },
        alpha: 0,
        duration: SHATTER.ms,
        ease: 'Quad.In',
        onComplete: () => shard.setVisible(false),
      });
    });
  }
}
