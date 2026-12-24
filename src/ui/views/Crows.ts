import Phaser from 'phaser';
import { CROWS, VIEW } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { plantFrame, TEXTURES } from './textures';

/** Crows that carry the options towards a row of plants, and take one after every mistake. */
export class Crows {
  private readonly crows: Phaser.GameObjects.Image[] = [];
  private readonly plants: Phaser.GameObjects.Image[] = [];
  /** They stop following the options once the question is answered. */
  private isCarrying = false;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout, plantCount: number) {
    const gap = VIEW.width / Math.max(1, plantCount);
    for (let i = 0; i < plantCount; i++) {
      this.plants.push(scene.add.image((i + 0.5) * gap, CROWS.plantY, TEXTURES.plants, plantFrame(i)).setDepth(CROWS.plantDepth));
    }
    if (plantCount === 0) return;
    for (let lane = 0; lane < lanes.laneCount; lane++) this.crows.push(scene.add.image(0, 0, TEXTURES.crow).setDepth(CROWS.depth));
  }

  arrive(): void {
    this.isCarrying = true;
    for (const crow of this.crows) {
      this.scene.tweens.killTweensOf(crow);
      crow.setVisible(true).setAlpha(1).setAngle(0).setScale(1);
    }
  }

  follow(rowY: number, centres: readonly number[], removed: readonly number[], timeMs: number): void {
    if (!this.isCarrying) return;
    this.crows.forEach((crow, lane) => {
      const beat = Math.sin(timeMs / CROWS.beatMs + lane);
      crow.setVisible(!removed.includes(lane)).setScale(1 - CROWS.beatScale * beat, 1 + CROWS.beatScale * beat);
      crow.setPosition(this.lanes.toPixelX(centres[lane] ?? lane + 0.5), rowY - CROWS.aboveRow + beat * CROWS.beatPx);
    });
  }

  /** The question is over: all fly off, but after a mistake one of them first takes a plant. */
  leave(thief: number | null, plantsLeft: number): void {
    this.isCarrying = false;
    this.crows.forEach((crow, lane) => {
      const plant = lane === thief ? this.plants[plantsLeft] : undefined;
      if (plant === undefined) this.flyOff([crow], lane - (this.lanes.laneCount - 1) / 2);
      else {
        this.scene.tweens.add({
          targets: crow, x: plant.x, y: plant.y - CROWS.grabAbove, duration: CROWS.diveMs, ease: 'Sine.InOut',
          onComplete: () => this.flyOff([crow, plant], lane === 0 ? -1 : 1),
        });
      }
    });
  }

  private flyOff(targets: Phaser.GameObjects.Image[], side: number): void {
    this.scene.tweens.add({ targets, x: `+=${side * CROWS.fleeX}`, y: `-=${CROWS.fleeY}`, alpha: 0, duration: CROWS.fleeMs, ease: 'Sine.In', onComplete: () => targets.forEach((t) => t.setVisible(false)) });
  }
}
