import type Phaser from 'phaser';
import { HUD, RIBBON } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';

/** A piece of cream paper with an outline and a coloured lower edge. x and y are its top left corner. */
export function paperPill(graphics: Phaser.GameObjects.Graphics, theme: CanvasTheme, x: number, y: number, width: number, height: number, radius: number, fill = theme.pill): Phaser.GameObjects.Graphics {
  return graphics
    .fillStyle(theme.edge, 1).fillRoundedRect(x, y + HUD.edge, width, height, radius)
    .fillStyle(fill, 1).fillRoundedRect(x, y, width, height, radius)
    .lineStyle(HUD.line, theme.icon, 1).strokeRoundedRect(x, y, width, height, radius);
}

/** A strip of paper with cut ends, around a word of this width. x and y are its middle. */
export function paperRibbon(graphics: Phaser.GameObjects.Graphics, theme: CanvasTheme, x: number, y: number, wordWidth: number): void {
  const right = Math.max(RIBBON.minWidth, wordWidth + RIBBON.padding * 2) / 2;
  const half = RIBBON.height / 2;
  const cut = right - RIBBON.notch;
  const outline = [[-right, -half], [right, -half], [cut, 0], [right, half], [-right, half], [-cut, 0]] as const;
  const strip = (dy: number, alpha: number): void => {
    graphics.fillStyle(theme.ribbon.face, alpha).fillPoints(outline.map(([px, py]) => ({ x: x + px, y: y + py + dy })), true);
  };
  graphics.clear();
  strip(RIBBON.shadowY, RIBBON.shadowAlpha);
  strip(0, 1);
}
