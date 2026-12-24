import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import type { CanvasTheme } from '../../config/theme';
import { FONT, HUD, LAYOUT, VIEW } from '../../config/layout';
import { addText } from './addText';

/** Pause button, score and place in the round. Score and round swap sides in right-to-left locales. */
export class Hud {
  private readonly score: Phaser.GameObjects.Text;
  private readonly round: Phaser.GameObjects.Text;
  private shownScore = -1;
  private shownPlace = -1;

  constructor(scene: Phaser.Scene, private readonly text: UiText, theme: CanvasTheme, onMenu: () => void) {
    const rtl = text.dir === 'rtl';
    const style = { fontStyle: 'bold', fontFamily: FONT.family, fontSize: `${FONT.hudSize}px`, color: theme.text, rtl };
    // The pause button keeps the left corner in every language.
    const left = HUD.menuSize + HUD.gap * 2 + HUD.padding;
    const right = VIEW.width - HUD.gap - HUD.padding;
    const start = rtl ? right : left;
    const end = rtl ? left : right;
    const pills = scene.add.graphics().setDepth(-3).fillStyle(theme.pill, 1);
    const top = LAYOUT.hudY - HUD.height / 2;
    pills.fillRoundedRect(HUD.gap, top, HUD.menuSize, HUD.height, HUD.radius);
    pills.fillRoundedRect(left - HUD.padding, top, HUD.pillWidth, HUD.height, HUD.radius);
    pills.fillRoundedRect(right + HUD.padding - HUD.pillWidth, top, HUD.pillWidth, HUD.height, HUD.radius);
    this.addPauseButton(scene, pills.fillStyle(theme.icon, 1), onMenu);
    this.score = addText(scene, start, LAYOUT.hudY, style).setOrigin(rtl ? 1 : 0, 0.5);
    this.round = addText(scene, end, LAYOUT.hudY, style).setOrigin(rtl ? 0 : 1, 0.5);
  }

  private addPauseButton(scene: Phaser.Scene, graphics: Phaser.GameObjects.Graphics, onMenu: () => void): void {
    const x = HUD.gap + HUD.menuSize / 2;
    for (const side of [-1, 1]) {
      const left = x + side * HUD.iconSpacing - HUD.iconLine / 2;
      graphics.fillRoundedRect(left, LAYOUT.hudY - HUD.iconHeight / 2, HUD.iconLine, HUD.iconHeight, HUD.iconLine / 2);
    }
    // The touch area is larger than the picture, for thumbs.
    scene.add.zone(x, LAYOUT.hudY, HUD.touchSize, HUD.touchSize).setInteractive().on('pointerdown', onMenu);
  }

  /** With a time limit, the seconds left are shown instead of the place in the round. */
  update(score: number, word: number, total: number, secondsLeft: number | null): void {
    // Called every frame; formatting is only worth doing when a number changed.
    if (score !== this.shownScore) this.score.setText(this.text.t('hud.score', { score }));
    const place = secondsLeft ?? word;
    if (place !== this.shownPlace) this.round.setText(secondsLeft === null ? this.text.t('hud.word', { word, total }) : this.text.t('hud.time', { seconds: secondsLeft }));
    this.shownScore = score;
    this.shownPlace = place;
  }
}
