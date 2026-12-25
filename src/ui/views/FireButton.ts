import type Phaser from 'phaser';
import type { UiText } from '../../core/text';
import { FIRE_BUTTON, FONT, HUD } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import { addText } from './addText';

/** The round button that fires once for every tap. */
export class FireButton {
  private readonly face: Phaser.GameObjects.Container;
  private isDown = false;

  constructor(private readonly scene: Phaser.Scene, text: UiText, theme: CanvasTheme, x: number, private readonly y: number) {
    const { radius, ring } = FIRE_BUTTON;
    scene.add.graphics().fillStyle(theme.icon, 1).fillCircle(x, y + FIRE_BUTTON.lift, radius);
    const paper = scene.add.graphics()
      .fillStyle(theme.pill, 1).fillCircle(0, 0, radius)
      .lineStyle(HUD.line, theme.icon, 1).strokeCircle(0, 0, radius)
      .fillStyle(theme.edge, 1).fillCircle(0, 0, radius - ring);
    const label = addText(scene, 0, 0, { fontFamily: FONT.family, fontSize: `${FONT.fireSize}px`, fontStyle: 'bold', color: theme.fireText, rtl: text.dir === 'rtl', padding: { top: 8, bottom: 8 } })
      .setText(text.t('fire.button')).setOrigin(0.5);
    this.face = scene.add.container(x, y, [paper, label]);
  }

  press(): void {
    const { scene, face, y } = this;
    this.isDown = true;
    scene.tweens.killTweensOf(face);
    face.setY(y + FIRE_BUTTON.lift).setScale(FIRE_BUTTON.pressedScale);
  }

  /** Safe to call every frame. */
  release(): void {
    if (!this.isDown) return;
    this.isDown = false;
    this.scene.tweens.add({ targets: this.face, y: this.y, scale: 1, duration: FIRE_BUTTON.releaseMs });
  }
}
