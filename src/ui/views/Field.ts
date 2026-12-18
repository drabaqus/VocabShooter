import Phaser from 'phaser';
import type { Bullet } from '../../core/bullets';
import { detectDirection } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';
import { FIELD_UNIT_PX } from '../../config/game';
import type { LaneLayout } from '../LaneLayout';

/** Static lanes, the prompt word, the cannon and the bullets in flight. */
export class Field {
  private readonly prompt: Phaser.GameObjects.Text;
  private readonly cannon: Phaser.GameObjects.Triangle;
  private readonly bullets: Phaser.GameObjects.Arc[] = [];
  private aimedLane = -1;

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout) {
    const g = scene.add.graphics();
    const top = LAYOUT.fallTopY - LAYOUT.targetHeight;
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      g.fillStyle(lane % 2 === 0 ? COLORS.lane : COLORS.background, 1);
      g.fillRect(lane * lanes.laneWidth, top, lanes.laneWidth, VIEW.height);
      if (lane > 0) {
        g.fillStyle(COLORS.laneDivider, 1);
        g.fillRect(lane * lanes.laneWidth, top, LAYOUT.laneDividerWidth, VIEW.height);
      }
    }
    this.prompt = scene.add
      .text(VIEW.width / 2, LAYOUT.promptY, '', { fontFamily: FONT.family, fontSize: `${FONT.promptSize}px`, fontStyle: 'bold', color: COLORS.promptText })
      .setOrigin(0.5);
    for (let i = 0; i < LAYOUT.bulletPoolSize; i++) {
      this.bullets.push(scene.add.circle(0, 0, LAYOUT.bulletRadius, COLORS.bullet).setVisible(false));
    }
    const w = LAYOUT.cannonWidth;
    const h = LAYOUT.cannonHeight;
    this.cannon = scene.add.triangle(0, LAYOUT.cannonY, 0, h, w / 2, 0, w, h, COLORS.cannon);
  }

  /** Bullets drawn above the falling options. */
  bringBulletsToTop(): void {
    for (const b of this.bullets) b.setDepth(1);
    this.cannon.setDepth(1);
  }

  setPrompt(text: string): void {
    this.prompt.setRTL(detectDirection(text) === 'rtl');
    this.prompt.setText(text);
  }

  aimAt(lane: number): void {
    if (lane === this.aimedLane) return;
    const first = this.aimedLane < 0;
    this.aimedLane = lane;
    const x = this.lanes.centerX(lane);
    if (first) {
      this.cannon.setX(x);
      return;
    }
    this.scene.tweens.add({ targets: this.cannon, x, duration: LAYOUT.cannonMoveMs, ease: 'Quad.Out' });
  }

  recoil(): void {
    this.cannon.setY(LAYOUT.cannonY + LAYOUT.recoilPx);
    this.scene.tweens.add({ targets: this.cannon, y: LAYOUT.cannonY, duration: LAYOUT.recoilMs });
  }

  drawBullets(bullets: readonly Bullet[]): void {
    this.bullets.forEach((sprite, i) => {
      const b = bullets[i];
      if (b === undefined) {
        sprite.setVisible(false);
        return;
      }
      sprite.setPosition(this.lanes.centerX(b.lane), LAYOUT.fallTopY + b.y * FIELD_UNIT_PX).setVisible(true);
    });
  }
}
