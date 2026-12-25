import { GAME_RULES } from '../../config/game';
import { COLORS, LAYOUT } from '../../config/layout';

// Only the question-wide hit requirement crosses the view boundary.
export const POWER_EVENT = 'garden:power';
const normal = { cannon: 'cannon', bullet: 'bullet', color: '#' + COLORS.bullet.toString(16), edge: '#ac5406', bands: 0 };
const strong = { cannon: 'cannon-jade', bullet: 'bullet-jade', color: '#27e2ce', edge: '#006360', bands: 1 };
const strongest = { cannon: 'cannon-violet', bullet: 'bullet-violet', color: '#c08aff', edge: '#542190', bands: 2 };
export const POWERS = [normal, strong, strongest] as const;
type Power = typeof normal;

export function powerFor(hitsNeeded: number): Power {
  const { learning, strong: known } = GAME_RULES.hitsToSelect;
  if (hitsNeeded <= known) return strongest;
  if (hitsNeeded <= learning) return strong;
  return normal;
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? radius * 0.48 : radius;
    ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = '#fff6b8';
  ctx.fill();
}

// Draw on a local 174-unit grid so the trim stays aligned with the barrel.
export function trim(ctx: CanvasRenderingContext2D, power: Power): void {
  if (!power.bands) return;
  ctx.save();
  ctx.scale(LAYOUT.cannonWidth / 174, LAYOUT.cannonHeight / 174);
  ctx.globalCompositeOperation = 'source-atop';
  const enamel = ctx.createLinearGradient(56, 0, 118, 0);
  enamel.addColorStop(0, power.edge);
  enamel.addColorStop(0.35, power.color);
  enamel.addColorStop(1, power.edge);
  for (let i = 0; i < power.bands; i++) {
    const y = 22 + i * 18;
    ctx.beginPath();
    ctx.moveTo(55, y);
    ctx.quadraticCurveTo(87, y - 14, 119, y);
    ctx.lineTo(119, y + 13);
    ctx.quadraticCurveTo(87, y - 1, 55, y + 13);
    ctx.closePath();
    ctx.fillStyle = enamel;
    ctx.fill();
    ctx.strokeStyle = '#ffdb79';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = enamel;
  ctx.beginPath();
  ctx.arc(87, 124, 17, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  if (power.bands === 2) star(ctx, 87, 124, 14);
  ctx.restore();
}

export function paintShot(ctx: CanvasRenderingContext2D, power: Power): void {
  const r = LAYOUT.bulletRadius;
  const tail = ctx.createLinearGradient(0, r, 0, r * 5);
  tail.addColorStop(0, power.bands ? power.color : '#fffce1');
  tail.addColorStop(1, '#fffce100');
  ctx.fillStyle = tail;
  const count = power.bands + 1;
  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) / 2) * r;
    ctx.beginPath();
    ctx.moveTo(r + offset * 0.55 - r * 0.73 / count, r);
    ctx.lineTo(r + offset * 0.88, r * (5 - Math.abs(offset) / r));
    ctx.lineTo(r + offset * 0.55 + r * 0.73 / count, r);
    ctx.fill();
  }
  const ball = ctx.createRadialGradient(r * 0.65, r * 0.55, 1, r, r, r);
  ball.addColorStop(0, '#fffad6');
  ball.addColorStop(0.47, power.color);
  ball.addColorStop(1, power.edge);
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.fill();
  if (power.bands === 2) star(ctx, r, r, r * 0.76);
}
