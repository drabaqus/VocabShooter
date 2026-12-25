import { loadPart } from './pictures';
import { paintShot, POWERS } from './power';
import { LAYOUT } from '../../config/layout';

/** Three shots on a square of 100: centre, top and size. */
const SHOTS = [[24, 40, 0.5], [50, 8, 0.62], [76, 34, 0.5]] as const;
const GRID = 100;

/** Shots close behind each other, for the workshop. */
export async function paintBurst(ctx: CanvasRenderingContext2D, size: number): Promise<void> {
  const ball = await loadPart('ball');
  for (const [x, y, scale] of SHOTS) {
    ctx.save();
    ctx.scale(size / GRID, size / GRID);
    ctx.translate(x - LAYOUT.bulletRadius * scale, y);
    ctx.scale(scale, scale);
    paintShot(ctx, ball, POWERS[2]);
    ctx.restore();
  }
}
