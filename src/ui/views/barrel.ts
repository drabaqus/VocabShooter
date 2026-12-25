import { CANNON } from '../../config/layout';
import { CANNON_SKINS } from '../../config/theme';
import { loadPart } from './pictures';
import type { Power } from './power';

// Shares of the picture's size: below its golden rim, where the paint and the bands go.
const RIM_SIDE = 0.24;
const RIM_DIP = 0.54;
const BAND_TOPS = [0.52, 0.7] as const;
const BAND_HEIGHT = 0.11;

/** The area below a line that is parallel to the rim. */
function below(ctx: CanvasRenderingContext2D, w: number, h: number, side: number, dip: number, height: number): void {
  ctx.beginPath();
  ctx.moveTo(0, side * h);
  ctx.quadraticCurveTo(w / 2, dip * h, w, side * h);
  ctx.lineTo(w, (side + height) * h);
  ctx.quadraticCurveTo(w / 2, (dip + height) * h, 0, (side + height) * h);
  ctx.closePath();
}

/** The barrel in the colour of the player's cannon, with a paper band for every step of strength. */
export function paintBarrel(ctx: CanvasRenderingContext2D, image: HTMLImageElement, w: number, h: number, skin: number, power: Power | null): void {
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(image, 0, 0, w, h);
  ctx.save();
  // Only over the picture itself, never around it.
  ctx.globalCompositeOperation = 'source-atop';
  const paint = CANNON_SKINS[skin];
  if (paint !== undefined && paint !== null) {
    below(ctx, w, h, RIM_SIDE, RIM_DIP, 1);
    ctx.fillStyle = paint;
    ctx.globalAlpha = 0.72;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const top of BAND_TOPS.slice(0, power?.bands ?? 0)) {
    below(ctx, w, h, top - 0.06, top + 0.06, BAND_HEIGHT);
    ctx.fillStyle = power?.color ?? '';
    ctx.fill();
  }
  ctx.restore();
}

/** Where the parts of the cannon are, on a square of 200: centre and width. */
const PARTS = { barrel: [100, 62, 74], petals: [100, 112, 150], face: [100, 112, 92], leaves: [100, 164, 168] } as const;
const GRID = 200;

/** The whole cannon on one canvas, for the workshop. */
export async function paintCannon(ctx: CanvasRenderingContext2D, size: number, skin: number): Promise<void> {
  const names = ['barrel', 'petals', 'face', 'leaves'] as const;
  const images = await Promise.all(names.map(loadPart));
  names.forEach((name, i) => {
    const image = images[i];
    if (image === undefined) return;
    const [x, y, width] = PARTS[name].map((value) => (value * size) / GRID) as [number, number, number];
    const height = ((width * image.height) / image.width) * (name === 'leaves' ? CANNON.leavesHeight : 1);
    let source: CanvasImageSource = image;
    if (name === 'barrel') {
      const painted = Object.assign(document.createElement('canvas'), { width: Math.ceil(width), height: Math.ceil(height) });
      const own = painted.getContext('2d');
      if (own !== null) {
        paintBarrel(own, image, painted.width, painted.height, skin, null);
        source = painted;
      }
    }
    ctx.drawImage(source, x - width / 2, y - height / 2, width, height);
  });
}
