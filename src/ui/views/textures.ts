import Phaser from 'phaser';
import { COLORS, LAYOUT, SHATTER } from '../../config/layout';
import { CRACK_STAGES, crackLines } from './cracks';

/**
 * Shapes drawn once into textures and shown as images. Vector shapes are re-tessellated
 * every frame, which costs the most on phones; images are batched by the GPU.
 */
export const TEXTURES = {
  target: 'box-target',
  correct: 'box-correct',
  wrong: 'box-wrong',
  bullet: 'bullet',
  cannon: 'cannon',
} as const;

export type BoxTexture = typeof TEXTURES.target | typeof TEXTURES.correct | typeof TEXTURES.wrong;

export const crackTexture = (stage: number): string => `crack-${stage}`;
/** The uncut picture; once a texture has shard frames, Phaser would otherwise pick the first shard. */
export const WHOLE_FRAME = '__BASE';
export const shardFrame = (index: number): string => `shard-${index}`;

/** Cuts a box texture into the pieces it breaks into. */
function addShardFrames(scene: Phaser.Scene, key: string, width: number, height: number): void {
  const w = width / SHATTER.columns;
  const h = height / SHATTER.rows;
  for (let i = 0; i < SHATTER.columns * SHATTER.rows; i++) {
    scene.textures.get(key).add(shardFrame(i), 0, (i % SHATTER.columns) * w, Math.floor(i / SHATTER.columns) * h, w, h);
  }
}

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

  addShardFrames(scene, TEXTURES.correct, boxWidth, h);
  addShardFrames(scene, TEXTURES.wrong, boxWidth, h);

  for (let stage = 1; stage <= CRACK_STAGES; stage++) {
    bake(crackTexture(stage), boxWidth, h, () => {
      g.lineStyle(LAYOUT.crackWidth, COLORS.crack, 1);
      for (const line of crackLines(stage)) g.strokePoints(line.map(([x, y]) => new Phaser.Math.Vector2(x * boxWidth, y * h)));
    });
  }

  const radius = LAYOUT.bulletRadius;
  bake(TEXTURES.bullet, radius * 2, radius * 2, () => g.fillStyle(COLORS.bullet, 1).fillCircle(radius, radius, radius));

  const cw = LAYOUT.cannonWidth;
  const ch = LAYOUT.cannonHeight;
  bake(TEXTURES.cannon, cw, ch, () => g.fillStyle(COLORS.cannon, 1).fillTriangle(0, ch, cw / 2, 0, cw, ch));
  g.destroy();
}
