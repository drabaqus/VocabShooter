import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import { COLORS, FONT, LAYOUT, VIEW } from '../../config/layout';

/** Score and place in the round. Sides mirror for right-to-left locales. */
export class Hud {
  private readonly score: Phaser.GameObjects.Text;
  private readonly round: Phaser.GameObjects.Text;
  private shownScore = -1;
  private shownWord = -1;

  constructor(scene: Phaser.Scene, private readonly text: UiText, private readonly wordsPerRound: number) {
    const rtl = text.dir === 'rtl';
    const style = { fontStyle: 'bold', fontFamily: FONT.family, fontSize: `${FONT.hudSize}px`, color: COLORS.text, rtl };
    const start = rtl ? VIEW.width - LAYOUT.hudMarginX : LAYOUT.hudMarginX;
    const end = rtl ? LAYOUT.hudMarginX : VIEW.width - LAYOUT.hudMarginX;
    this.score = scene.add.text(start, LAYOUT.hudY, '', style).setOrigin(rtl ? 1 : 0, 0.5);
    this.round = scene.add.text(end, LAYOUT.hudY, '', style).setOrigin(rtl ? 0 : 1, 0.5);
  }

  update(score: number, word: number): void {
    // Called every frame; formatting is only worth doing when a number changed.
    if (score !== this.shownScore) this.score.setText(this.text.t('hud.score', { score }));
    if (word !== this.shownWord) this.round.setText(this.text.t('hud.word', { word, total: this.wordsPerRound }));
    this.shownScore = score;
    this.shownWord = word;
  }
}
