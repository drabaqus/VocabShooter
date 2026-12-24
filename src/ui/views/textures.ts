import Phaser from 'phaser';
import { COLORS, LAYOUT } from '../../config/layout';

/**
 * Shapes drawn once into textures and shown as images. Vector shapes are re-tessellated
 * every frame, which costs the most on phones; images are batched by the GPU.
 */
export const TEXTURES = {
  target: 'box-target',
  correct: 'box-correct',
  wrong: 'box-wrong',
  outline: 'box-outline',
  bullet: 'bullet',
  cannon: 'cannon',
} as const;

export type BoxTexture = typeof TEXTURES.target | typeof TEXTURES.correct | typeof TEXTURES.wrong;

export function createTextures(scene: Phaser.Scene, boxWidth: number): void {
  // Textures belong to the game, not the scene, so they survive a restart.
  if (scene.textures.exists(TEXTURES.target)) return;
  const g = scene.make.graphics({}, false);
  const bake = (key: string, width: number, height: number, draw: () => void): void => {
    g.clear();
    draw();
    g.generateTexture(key, Math.ceil(width), Math.ceil(height));
  };

  const h = LAYOUT.targetHeight;
  const r = LAYOUT.targetCornerRadius;
  const boxes: ReadonlyArray<readonly [BoxTexture, number]> = [
    [TEXTURES.target, COLORS.target],
    [TEXTURES.correct, COLORS.targetCorrect],
    [TEXTURES.wrong, COLORS.targetWrong],
  ];
  for (const [key, color] of boxes) {
    bake(key, boxWidth, h, () => g.fillStyle(color, 1).fillRoundedRect(0, 0, boxWidth, h, r));
  }

  const line = LAYOUT.hitOutlineWidth;
  bake(TEXTURES.outline, boxWidth + line, h + line, () =>
    g.lineStyle(line, COLORS.hitOutline, 1).strokeRoundedRect(line / 2, line / 2, boxWidth, h, r));

  const radius = LAYOUT.bulletRadius;
  bake(TEXTURES.bullet, radius * 2, radius * 2, () => g.fillStyle(COLORS.bullet, 1).fillCircle(radius, radius, radius));

  const cw = LAYOUT.cannonWidth;
  const ch = LAYOUT.cannonHeight;
  bake(TEXTURES.cannon, cw, ch, () => g.fillStyle(COLORS.cannon, 1).fillTriangle(0, ch, cw / 2, 0, cw, ch));
  g.destroy();
}
