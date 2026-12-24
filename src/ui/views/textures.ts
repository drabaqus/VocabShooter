import { POWERS, paintShot, trim } from './power';
import bossUrl from './boss.svg';
import cannonUrl from './cannon.webp';
import Phaser from 'phaser';
import { BOSS, COLORS, LAYOUT, SHATTER } from '../../config/layout';
import { CANVAS_THEMES, type ThemeId } from '../../config/theme';
import { CRACK_STAGES, crackLines } from './cracks';

/**
 * Shapes drawn once into textures and shown as images. Vector shapes are re-tessellated
 * every frame, which costs the most on phones; images are batched by the GPU.
 */
export const TEXTURES = {
  target: 'box-target',
  correct: 'box-correct',
  wrong: 'box-wrong',
  golden: 'box-golden',
  boss: 'boss',
} as const;

export type BoxTexture = typeof TEXTURES.target | typeof TEXTURES.correct | typeof TEXTURES.wrong | typeof TEXTURES.golden;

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

let bakedTheme: ThemeId | null = null;

export function createTextures(scene: Phaser.Scene, boxWidth: number, themeId: ThemeId): void {
  // Textures belong to the game, not the scene, so they survive a restart.
  if (bakedTheme === themeId) return;
  bakedTheme = themeId;
  const theme = CANVAS_THEMES[themeId];
  const bake = (key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): void => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const texture = scene.textures.createCanvas(key, Math.ceil(w), h);
    if (!texture) return;
    paint(texture.context);
    texture.refresh();
  };
  const h = LAYOUT.targetHeight;
  const boxes = [
    [TEXTURES.target, theme.target],
    [TEXTURES.correct, theme.correct],
    [TEXTURES.wrong, theme.wrong],
    [TEXTURES.golden, theme.golden],
  ] as const;
  for (const [key, [light, color, edge]] of boxes) {
    bake(key, boxWidth, h, (ctx) => {
      const face = ctx.createLinearGradient(0, 0, 0, h);
      face.addColorStop(0, light);
      face.addColorStop(0.19, color);
      face.addColorStop(0.79, color);
      face.addColorStop(1, edge);
      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.roundRect(0, 3, boxWidth, h - 3, LAYOUT.targetCornerRadius);
      ctx.fill();
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.roundRect(1, 0, boxWidth - 2, h - 6, LAYOUT.targetCornerRadius);
      ctx.fill();
    });
  }
  addShardFrames(scene, TEXTURES.target, boxWidth, h);
  addShardFrames(scene, TEXTURES.golden, boxWidth, h);
  for (let stage = 1; stage <= CRACK_STAGES; stage++) {
    bake(crackTexture(stage), boxWidth, h, (ctx) => {
      ctx.strokeStyle = theme.crack;
      ctx.lineWidth = LAYOUT.crackWidth;
      ctx.lineJoin = 'round';
      ctx.shadowColor = theme.crackGlow;
      ctx.shadowOffsetY = 2;
      for (const line of crackLines(stage)) {
        ctx.beginPath();
        for (const [x, y] of line) ctx.lineTo(x * boxWidth, y * h);
        ctx.stroke();
      }
    });
  }
  const r = LAYOUT.bulletRadius;
  for (const power of POWERS) {
    bake(power.bullet, r * 2, r * 5, (ctx) => paintShot(ctx, power));
  }

  // Refresh the shared textures once after decoding, even if the player starts immediately.
  const picture = (key: string, url: string, w: number, height: number, fallback: number, decorate: (ctx: CanvasRenderingContext2D) => void): void => {
    bake(key, w, height, (ctx) => {
      ctx.fillStyle = '#' + fallback.toString(16);
      ctx.beginPath();
      ctx.roundRect(0, 0, w, height, 56);
      ctx.fill();
      decorate(ctx);
      const image = new Image();
      image.onload = () => {
        if (!scene.textures.exists(key)) return;
        ctx.clearRect(0, 0, w, height);
        ctx.drawImage(image, 0, 0, w, height);
        decorate(ctx);
        (scene.textures.get(key) as Phaser.Textures.CanvasTexture).refresh();
      };
      image.src = url;
    });
  };
  picture(TEXTURES.boss, bossUrl, BOSS.width, BOSS.height, COLORS.boss, () => undefined);
  for (const power of POWERS) {
    picture(power.cannon, cannonUrl, LAYOUT.cannonWidth, LAYOUT.cannonHeight, COLORS.cannon, (ctx) => trim(ctx, power));
  }
}
