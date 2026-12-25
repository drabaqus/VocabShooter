import { GAME_RULES } from '../../config/game';
import { LAYOUT } from '../../config/layout';

// Only the question-wide hit requirement crosses the view boundary.
export const POWER_EVENT = 'garden:power';

/** How strong the shots look: words that are known well break sooner. */
export interface Power {
  readonly barrel: string;
  readonly bullet: string;
  /** Bands around the barrel, and the paper tail of the shot. */
  readonly color: string;
  readonly bands: number;
}

const normal: Power = { barrel: 'barrel', bullet: 'bullet', color: '#fbf1da', bands: 0 };
const strong: Power = { barrel: 'barrel-strong', bullet: 'bullet-strong', color: '#e2553c', bands: 1 };
const strongest: Power = { barrel: 'barrel-strongest', bullet: 'bullet-strongest', color: '#f6bf26', bands: 2 };
export const POWERS = [normal, strong, strongest] as const;

export function powerFor(hitsNeeded: number): Power {
  const { learning, strong: known } = GAME_RULES.hitsToSelect;
  if (hitsNeeded <= known) return strongest;
  if (hitsNeeded <= learning) return strong;
  return normal;
}

/** A paper ball with a tail of paper strips, one more for every step of strength. */
export function paintShot(ctx: CanvasRenderingContext2D, ball: HTMLImageElement, { color, bands }: Power): void {
  const r = LAYOUT.bulletRadius;
  const strips = bands + 1;
  ctx.fillStyle = color;
  for (let i = 0; i < strips; i++) {
    const x = r + (i - (strips - 1) / 2) * r * 0.62;
    const end = r * (4.6 - Math.abs(i - (strips - 1) / 2));
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, r);
    ctx.lineTo(x + r * 0.3, r);
    ctx.lineTo(x + r * 0.16, end);
    ctx.lineTo(x, end - r * 0.4);
    ctx.lineTo(x - r * 0.16, end);
    ctx.fill();
  }
  ctx.drawImage(ball, 0, 0, r * 2, r * 2);
}
