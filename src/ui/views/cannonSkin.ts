import { CANNON_SKINS } from '../../config/theme';

/** Red of the painted parts in the picture; their shading is measured against it. */
const PAINT_RED = 234;
const share = (value: number): number => Math.min(1, Math.max(0, value));

/** Repaints the orange parts of the cannon and leaves its gold and wood alone. The first look is the picture itself. */
export function paintSkin(ctx: CanvasRenderingContext2D, width: number, height: number, skin: number): void {
  const paint = CANNON_SKINS[skin];
  if (paint === undefined || paint === null) return;
  const picture = ctx.getImageData(0, 0, width, height);
  const { data } = picture;
  for (let i = 0; i < data.length; i += 4) {
    const [r = 0, g = 0, b = 0] = data.subarray(i, i + 3);
    // Wood has little colour and gold much green; soft limits keep the edges smooth.
    const amount = share((r - b - 85) / 45) * share((0.66 - g / Math.max(1, r)) / 0.08);
    if (amount === 0) continue;
    const shade = r / PAINT_RED;
    paint.forEach((channel, c) => {
      data[i + c] = (data[i + c] ?? 0) * (1 - amount) + channel * shade * amount;
    });
  }
  ctx.putImageData(picture, 0, 0);
}
