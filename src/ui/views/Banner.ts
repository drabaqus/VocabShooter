import type Phaser from 'phaser';
import type { UiText } from '../../core/text';
import type { CanvasTheme } from '../../config/theme';
import { BANNER, FONT, VIEW } from '../../config/layout';
import { addText } from './addText';
import { paperPill } from './paperPill';

/** A short message over the field, for power-ups, the golden word and the boss. */
export class Banner {
  private readonly root: Phaser.GameObjects.Container;
  /** One label per line, because Phaser cannot centre lines of right-to-left text. */
  private readonly lines: Phaser.GameObjects.Text[] = [];
  /** Keeps the words readable over the dots of the aim. */
  private readonly pill: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene, private readonly text: UiText, private readonly theme: CanvasTheme) {
    this.root = scene.add.container(VIEW.width / 2, 0).setVisible(false);
    this.pill = scene.add.graphics();
    this.root.add(this.pill);
  }

  show(keys: readonly string[], rowY: number): void {
    if (keys.length === 0) return;
    const below = rowY + BANNER.belowRow;
    this.root.setY(below <= BANNER.maxY ? below : rowY - BANNER.aboveRow);
    const lines = keys.flatMap((key) => this.text.t(key).split('\n'));
    while (this.lines.length < lines.length) this.lines.push(this.addLine());
    this.lines.forEach((label, i) => {
      label.setText(lines[i] ?? '').setY((i - (lines.length - 1) / 2) * BANNER.lineHeight);
      label.setScale(Math.min(1, BANNER.maxWidth / Math.max(1, label.width)));
    });
    const width = Math.max(...this.lines.slice(0, lines.length).map((label) => label.displayWidth)) + BANNER.padX * 2;
    const height = lines.length * BANNER.lineHeight + BANNER.padY * 2;
    paperPill(this.pill.clear(), this.theme, -width / 2, -height / 2, width, height, BANNER.radius);
    this.scene.tweens.killTweensOf(this.root);
    this.root.setVisible(true).setAlpha(1).setScale(BANNER.startScale);
    this.scene.tweens.add({ targets: this.root, scale: 1, duration: BANNER.popMs, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: this.root, alpha: 0, delay: BANNER.stayMs, duration: BANNER.fadeMs, onComplete: () => this.root.setVisible(false) });
  }

  private addLine(): Phaser.GameObjects.Text {
    const label = addText(this.scene, 0, 0, {
      fontFamily: FONT.family, fontSize: `${FONT.bannerSize}px`, fontStyle: 'bold', color: this.theme.prompt,
      rtl: this.text.dir === 'rtl', padding: { x: 10, top: 8, bottom: 8 },
    }).setOrigin(0.5);
    this.root.add(label);
    return label;
  }
}
