import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import { COLORS, FONT, HUD, LAYOUT, VIEW } from '../../config/layout';

/** Menu button, score and place in the round. Score and round swap sides in right-to-left locales. */
export class Hud {
  private readonly score: Phaser.GameObjects.Text;
  private readonly round: Phaser.GameObjects.Text;
  private shownScore = -1;
  private shownWord = -1;

  constructor(scene: Phaser.Scene, private readonly text: UiText, private readonly wordsPerRound: number, onMenu: () => void) {
    const rtl = text.dir === 'rtl';
    const style = { fontStyle: 'bold', fontFamily: FONT.family, fontSize: `${FONT.hudSize}px`, color: COLORS.text, rtl };
    // The menu button keeps the left corner, the same place as on the other screens.
    const left = HUD.menuSize + HUD.gap * 2 + HUD.padding;
    const right = VIEW.width - HUD.gap - HUD.padding;
    const start = rtl ? right : left;
    const end = rtl ? left : right;
    const pills = scene.add.graphics().setDepth(-3).fillStyle(COLORS.pill, 1);
    const top = LAYOUT.hudY - HUD.height / 2;
    pills.fillRoundedRect(HUD.gap, top, HUD.menuSize, HUD.height, HUD.radius);
    pills.fillRoundedRect(left - HUD.padding, top, HUD.pillWidth, HUD.height, HUD.radius);
    pills.fillRoundedRect(right + HUD.padding - HUD.pillWidth, top, HUD.pillWidth, HUD.height, HUD.radius);
    this.addMenuButton(scene, pills, onMenu);
    this.score = scene.add.text(start, LAYOUT.hudY, '', style).setOrigin(rtl ? 1 : 0, 0.5);
    this.round = scene.add.text(end, LAYOUT.hudY, '', style).setOrigin(rtl ? 0 : 1, 0.5);
  }

  private addMenuButton(scene: Phaser.Scene, graphics: Phaser.GameObjects.Graphics, onMenu: () => void): void {
    const x = HUD.gap + HUD.menuSize / 2;
    graphics.fillStyle(COLORS.menuIcon, 1);
    for (const line of [-1, 0, 1]) {
      const y = LAYOUT.hudY + line * HUD.iconSpacing - HUD.iconLine / 2;
      graphics.fillRoundedRect(x - HUD.iconWidth / 2, y, HUD.iconWidth, HUD.iconLine, HUD.iconLine / 2);
    }
    // The touch area is larger than the picture, for thumbs.
    scene.add.zone(x, LAYOUT.hudY, HUD.touchSize, HUD.touchSize).setInteractive().on('pointerdown', onMenu);
  }

  update(score: number, word: number): void {
    // Called every frame; formatting is only worth doing when a number changed.
    if (score !== this.shownScore) this.score.setText(this.text.t('hud.score', { score }));
    if (word !== this.shownWord) this.round.setText(this.text.t('hud.word', { word, total: this.wordsPerRound }));
    this.shownScore = score;
    this.shownWord = word;
  }
}
