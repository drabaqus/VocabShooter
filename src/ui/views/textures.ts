import type Phaser from 'phaser';
import { AIM, BOSS, BUTTERFLY, CANNON, CROWS, LAYOUT, METER, SHATTER, SPEED_BUTTON } from '../../config/layout';
import { CANVAS_THEMES, type ThemeId } from '../../config/theme';
import { SPEEDS } from '../../config/game';
import { ICONS } from '../../config/icons';
import { powerUps } from '../../core/powerups';
import plantsUrl from '../paper/plants.webp';
import { paintBarrel } from './barrel';
import { BOSS_PICTURES, bossTexture, TURNING_BOSSES } from './bossPictures';
import { CRACK_STAGES, crackLines } from './cracks';
import { loadGrain, loadIcon, loadPart, loadPicture } from './pictures';
import { paintShot, POWERS } from './power';

/**
 * Pictures drawn once at the size they are shown and used as images. Vector shapes are
 * re-tessellated every frame, which costs the most on phones; images are batched by the GPU.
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
  petals: 'petals',
  face: 'face',
  leaves: 'leaves',
  butterfly: 'butterfly',
  wingLeft: 'wing-left',
  wingRight: 'wing-right',
  giftBox: 'gift-box',
  giftLid: 'gift-lid',
} as const;

export type BoxTexture = typeof TEXTURES.target | typeof TEXTURES.correct | typeof TEXTURES.wrong | typeof TEXTURES.golden;

/** A flower of the garden; every plant in a row gets another one. */
export const plantFrame = (index: number): string => `plant-${index % (CROWS.sheetColumns - CROWS.firstFlower)}`;
export const crackTexture = (stage: number): string => `crack-${stage}`;
export const iconTexture = (name: string): string => `icon-${name}`;
/** The uncut picture; once a texture has shard frames, Phaser would otherwise pick the first shard. */
export const WHOLE_FRAME = '__BASE';
export const shardFrame = (index: number): string => `shard-${index}`;

/** Icons the game draws, by name, with the width they are shown at. */
const GAME_ICONS: ReadonlyArray<readonly [string, number]> = [
  ['heart', BOSS.iconSize], ['shield', BOSS.iconSize], ['speaker', LAYOUT.promptIconSize],
  ...[...powerUps.values()].map(({ icon }): readonly [string, number] => [ICONS[icon] ?? '', METER.powerSize]),
  ...Object.values(SPEEDS).map(({ icon }): readonly [string, number] => [ICONS[icon] ?? '', SPEED_BUTTON.iconSize]),
];

/** Paper parts by their texture, which is also their file name, with the width they are shown at. */
const PARTS: ReadonlyArray<readonly [string, number]> = [
  [TEXTURES.petals, CANNON.petalsWidth], [TEXTURES.face, CANNON.faceWidth], [TEXTURES.leaves, CANNON.leavesWidth],
  [TEXTURES.butterfly, BUTTERFLY.bodyWidth], [TEXTURES.wingLeft, BUTTERFLY.wingWidth], [TEXTURES.wingRight, BUTTERFLY.wingWidth],
  [TEXTURES.giftBox, METER.boxWidth], [TEXTURES.giftLid, METER.lidWidth],
];

/** Cuts a box texture into the pieces it breaks into. */
function addShardFrames(textures: Phaser.Textures.TextureManager, key: string, width: number, height: number): void {
  const w = width / SHATTER.columns;
  const h = height / SHATTER.rows;
  for (let i = 0; i < SHATTER.columns * SHATTER.rows; i++) {
    textures.get(key).add(shardFrame(i), 0, (i % SHATTER.columns) * w, Math.floor(i / SHATTER.columns) * h, w, h);
  }
}

let baked = '';

/** Textures belong to the game, not the scene, so they are only made again for another look. Resolves when all are drawn. */
export async function createTextures(textures: Phaser.Textures.TextureManager, boxWidth: number, themeId: ThemeId, skin: number): Promise<void> {
  const look = `${themeId}-${skin}`;
  if (baked === look) return;
  const theme = CANVAS_THEMES[themeId];
  const [grain, barrel, ball, plants, crow] = await Promise.all([loadGrain(), loadPart('barrel'), loadPart('ball'), loadPicture(plantsUrl), loadPart('crow')]);
  const parts = await Promise.all(PARTS.map(async ([name, width]) => [name, width, await loadPart(name)] as const));
  const icons = await Promise.all(GAME_ICONS.map(async ([name, width]) => [iconTexture(name), width, await loadIcon(name)] as const));
  const bosses = await Promise.all(Object.entries(BOSS_PICTURES).map(async ([id, url]) => {
    const turning = TURNING_BOSSES[id];
    const blades = turning === undefined ? null : await loadPart(turning.blades);
    return { id, body: turning === undefined ? await loadPicture(url) : await loadPart(turning.body), blades, bladesKey: turning?.blades ?? '' };
  }));

  const bake = (key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): void => {
    if (textures.exists(key)) textures.remove(key);
    const texture = textures.createCanvas(key, Math.ceil(w), Math.ceil(h));
    if (!texture) return;
    texture.context.imageSmoothingQuality = 'high';
    paint(texture.context);
    texture.refresh();
  };
  const bakeImage = (key: string, width: number, image: HTMLImageElement): void => {
    const height = (width * image.height) / image.width;
    bake(key, width, height, (ctx) => ctx.drawImage(image, 0, 0, width, height));
  };

  const h = LAYOUT.targetHeight;
  const line = LAYOUT.targetLine;
  const boxes = [
    [TEXTURES.target, theme.target],
    [TEXTURES.correct, theme.correct],
    [TEXTURES.wrong, theme.wrong],
    [TEXTURES.answer, theme.answer],
    [TEXTURES.golden, theme.golden],
  ] as const;
  for (const [key, { face, edge, line: outline }] of boxes) {
    bake(key, boxWidth, h, (ctx) => {
      const paper = (inset: number, top: number, bottom: number, fill: string | CanvasPattern | null): void => {
        if (fill === null) return;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(inset, top, boxWidth - inset * 2, bottom - top, LAYOUT.targetCornerRadius - inset);
        ctx.fill();
      };
      paper(0, LAYOUT.targetEdge, h, edge);
      paper(0, 0, h - LAYOUT.targetEdge, outline);
      paper(line, line, h - LAYOUT.targetEdge - line, face);
      paper(0, 0, h, ctx.createPattern(grain, 'repeat'));
    });
  }
  addShardFrames(textures, TEXTURES.target, boxWidth, h);
  addShardFrames(textures, TEXTURES.golden, boxWidth, h);
  for (let stage = 1; stage <= CRACK_STAGES; stage++) {
    bake(crackTexture(stage), boxWidth, h, (ctx) => {
      ctx.strokeStyle = theme.crack;
      ctx.lineWidth = LAYOUT.crackWidth;
      ctx.lineJoin = 'round';
      ctx.shadowColor = theme.crackGlow;
      ctx.shadowOffsetY = 2;
      for (const points of crackLines(stage)) {
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x * boxWidth, y * h);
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

  for (const [key, width, image] of [...parts, ...icons]) bakeImage(key, width, image);
  for (const power of POWERS) {
    bake(power.bullet, LAYOUT.bulletRadius * 2, LAYOUT.bulletRadius * 5, (ctx) => paintShot(ctx, ball, power));
    bake(power.barrel, CANNON.barrelWidth, CANNON.barrelHeight, (ctx) => paintBarrel(ctx, barrel, CANNON.barrelWidth, CANNON.barrelHeight, skin, power));
  }
  for (const { id, body, blades, bladesKey } of bosses) {
    // As high as the room allows; the windmill is narrow, the others are wide.
    bakeImage(bossTexture(id), Math.min(BOSS.width, (BOSS.height * body.width) / body.height), body);
    if (blades !== null) bakeImage(bladesKey, BOSS.bladesWidth, blades);
  }
  bakeImage(TEXTURES.crow, CROWS.width, crow);
  bakeImage(TEXTURES.plants, CROWS.plantSize * CROWS.sheetColumns, plants);
  for (let i = 0; i < CROWS.sheetColumns - CROWS.firstFlower; i++) {
    textures.get(TEXTURES.plants).add(plantFrame(i), 0, (CROWS.firstFlower + i) * CROWS.plantSize, 0, CROWS.plantSize, CROWS.plantSize);
  }
  baked = look;
}
