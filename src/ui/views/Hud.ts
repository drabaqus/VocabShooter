import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';

/** Score and lives. Sides mirror for right-to-left locales. */
export class Hud {
  private readonly score: Phaser.GameObjects.Text;
  private readonly lives: Phaser.GameObjects.Text;
  private shownScore = -1;
  private shownLives = -1;

  constructor(scene: Phaser.Scene, private readonly text: UiText) {
    const rtl = text.dir === 'rtl';
    const style = { fontFamily: FONT.family, fontSize: `${FONT.hudSize}px`, color: COLORS.text, rtl };
    const start = rtl ? VIEW.width - LAYOUT.hudMarginX : LAYOUT.hudMarginX;
    const end = rtl ? LAYOUT.hudMarginX : VIEW.width - LAYOUT.hudMarginX;
    this.score = scene.add.text(start, LAYOUT.hudY, '', style).setOrigin(rtl ? 1 : 0, 0.5);
    this.lives = scene.add.text(end, LAYOUT.hudY, '', style).setOrigin(rtl ? 0 : 1, 0.5);
  }

  update(score: number, lives: number): void {
    // Called every frame; formatting is only worth doing when a number changed.
    if (score !== this.shownScore) this.score.setText(this.text.t('hud.score', { score }));
    if (lives !== this.shownLives) this.lives.setText(this.text.t('hud.lives', { lives }));
    this.shownScore = score;
    this.shownLives = lives;
  }
}
