import cannonUrl from './cannon.webp';
import gardenUrl from './garden.webp';
import Phaser from 'phaser';
import { COLORS, LAYOUT, SHATTER, VIEW } from '../../config/layout';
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
  garden: 'garden',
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
  const bake = (key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): void => {
    const texture = scene.textures.createCanvas(key, Math.ceil(w), h);
    if (!texture) return;
    paint(texture.context);
    texture.refresh();
  };
  const h = LAYOUT.targetHeight;
  const boxes = [
    [TEXTURES.target, COLORS.target, '#c78c42'],
    [TEXTURES.correct, COLORS.targetCorrect, '#467324'],
    [TEXTURES.wrong, COLORS.targetWrong, '#ab4324'],
  ] as const;
  for (const [key, color, edge] of boxes) {
    bake(key, boxWidth, h, (ctx) => {
      const face = ctx.createLinearGradient(0, 0, 0, h);
      face.addColorStop(0, '#fffdf0');
      face.addColorStop(0.19, '#' + color.toString(16));
      face.addColorStop(0.79, '#' + color.toString(16));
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
  for (let stage = 1; stage <= CRACK_STAGES; stage++) {
    bake(crackTexture(stage), boxWidth, h, (ctx) => {
      ctx.strokeStyle = '#' + COLORS.crack.toString(16);
      ctx.lineWidth = LAYOUT.crackWidth;
      ctx.lineJoin = 'round';
      ctx.shadowColor = '#fff9df';
      ctx.shadowOffsetY = 2;
      for (const line of crackLines(stage)) {
        ctx.beginPath();
        for (const [x, y] of line) ctx.lineTo(x * boxWidth, y * h);
        ctx.stroke();
      }
    });
  }
  const r = LAYOUT.bulletRadius;
  bake(TEXTURES.bullet, r * 2, r * 5, (ctx) => {
    const tail = ctx.createLinearGradient(0, r, 0, r * 5);
    tail.addColorStop(0, '#fffce1');
    tail.addColorStop(1, '#fffce100');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(4, r);
    ctx.lineTo(r, r * 5);
    ctx.lineTo(r * 2 - 4, r);
    ctx.fill();
    const ball = ctx.createRadialGradient(r * 0.65, r * 0.55, 1, r, r, r);
    ball.addColorStop(0, '#fffad6');
    ball.addColorStop(0.47, '#' + COLORS.bullet.toString(16));
    ball.addColorStop(1, '#ac5406');
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Refresh the shared textures once after decoding, even if the player starts immediately.
  const picture = (key: string, url: string, w: number, height: number, fallback: number): void => {
    bake(key, w, height, (ctx) => {
      ctx.fillStyle = '#' + fallback.toString(16);
      ctx.beginPath();
      ctx.roundRect(0, 0, w, height, key === TEXTURES.cannon ? 56 : 0);
      ctx.fill();
      const image = new Image();
      image.onload = () => {
        if (!scene.textures.exists(key)) return;
        ctx.clearRect(0, 0, w, height);
        ctx.drawImage(image, 0, 0, w, height);
        (scene.textures.get(key) as Phaser.Textures.CanvasTexture).refresh();
      };
      image.src = url;
    });
  };
  picture(TEXTURES.garden, gardenUrl, VIEW.width, VIEW.height, COLORS.background);
  picture(TEXTURES.cannon, cannonUrl, LAYOUT.cannonWidth, LAYOUT.cannonHeight, COLORS.cannon);
}
