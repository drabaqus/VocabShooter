import type Phaser from 'phaser';
import { HUD } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';

/** A piece of cream paper with an outline and a coloured lower edge. x and y are its top left corner. */
export function paperPill(graphics: Phaser.GameObjects.Graphics, theme: CanvasTheme, x: number, y: number, width: number, height: number, radius: number, fill = theme.pill): Phaser.GameObjects.Graphics {
  return graphics
    .fillStyle(theme.edge, 1).fillRoundedRect(x, y + HUD.edge, width, height, radius)
    .fillStyle(fill, 1).fillRoundedRect(x, y, width, height, radius)
    .lineStyle(HUD.line, theme.icon, 1).strokeRoundedRect(x, y, width, height, radius);
}
