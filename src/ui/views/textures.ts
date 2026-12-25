import { POWERS, paintShot, trim } from './power';
import { BOSS_PICTURES, bossTexture } from './bossPictures';
import { paintSkin } from './cannonSkin';
import plantsUrl from '../plants.svg';
import crowUrl from './crow.svg';
import cannonUrl from './cannon.webp';
import Phaser from 'phaser';
import { AIM, BOSS, COLORS, CROWS, LAYOUT, SHATTER } from '../../config/layout';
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
  answer: 'box-answer',
  golden: 'box-golden',
  aimDot: 'aim-dot',
  aimFrame: 'aim-frame',
  crow: 'crow',
  plants: 'plants',
} as const;

export type BoxTexture = typeof TEXTURES.target | typeof TEXTURES.correct | typeof TEXTURES.wrong | typeof TEXTURES.golden;

/** A flower of the garden; every plant in a row gets another one. */
export const plantFrame = (index: number): string => `plant-${index % (CROWS.sheetColumns - CROWS.firstFlower)}`;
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

let baked = '';

export function createTextures(scene: Phaser.Scene, boxWidth: number, themeId: ThemeId, skin: number): void {
  // Textures belong to the game, not the scene, so they survive a restart.
  const look = `${themeId}-${skin}`;
  if (baked === look) return;
  baked = look;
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
    [TEXTURES.answer, theme.answer],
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
  const aimColor = '#' + theme.icon.toString(16).padStart(6, '0');
  bake(TEXTURES.aimDot, AIM.dotRadius * 2, AIM.dotRadius * 2, (ctx) => {
    ctx.fillStyle = aimColor;
    ctx.beginPath();
    ctx.arc(AIM.dotRadius, AIM.dotRadius, AIM.dotRadius, 0, Math.PI * 2);
    ctx.fill();
  });
  const pad = AIM.framePx;
  bake(TEXTURES.aimFrame, boxWidth + pad * 2, h + pad * 2, (ctx) => {
    ctx.strokeStyle = aimColor;
    ctx.lineWidth = AIM.frameLine;
    ctx.beginPath();
    ctx.roundRect(pad / 2, pad / 2, boxWidth + pad, h + pad, LAYOUT.targetCornerRadius + pad / 2);
    ctx.stroke();
  });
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
  for (const [id, url] of Object.entries(BOSS_PICTURES)) picture(bossTexture(id), url, BOSS.width, BOSS.height, COLORS.boss, () => undefined);
  picture(TEXTURES.crow, crowUrl, CROWS.width, CROWS.height, COLORS.crow, () => undefined);
  picture(TEXTURES.plants, plantsUrl, CROWS.plantSize * CROWS.sheetColumns, CROWS.plantSize * CROWS.sheetRows, COLORS.plant, () => undefined);
  for (let i = 0; i < CROWS.sheetColumns - CROWS.firstFlower; i++) {
    scene.textures.get(TEXTURES.plants).add(plantFrame(i), 0, (CROWS.firstFlower + i) * CROWS.plantSize, 0, CROWS.plantSize, CROWS.plantSize);
  }
  for (const power of POWERS) {
    picture(power.cannon, cannonUrl, LAYOUT.cannonWidth, LAYOUT.cannonHeight, COLORS.cannon, (ctx) => {
      paintSkin(ctx, LAYOUT.cannonWidth, LAYOUT.cannonHeight, skin);
      trim(ctx, power);
    });
  }
}
