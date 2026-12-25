import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import { FIRE_BAR, FONT, VIEW } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import { addText } from './addText';
import { paperPill } from './paperPill';

/**
 * A wide button under the field, for players who aim with one finger and fire with another.
 * The whole field shrinks a little to make room, so nothing is covered.
 */
export class FireBar {
  private finger: Phaser.Input.Pointer | null = null;
  private since = 0;

  constructor(scene: Phaser.Scene, text: UiText, theme: CanvasTheme) {
    const { zoom, y, height, radius } = FIRE_BAR;
    const width = VIEW.width / zoom - FIRE_BAR.margin * 2;
    // Keeps the top of the field at the top of the screen.
    scene.cameras.main.setZoom(zoom).setScroll(0, VIEW.height / 2 / zoom - VIEW.height / 2);
    const pill = paperPill(scene.add.graphics(), theme, -width / 2, -height / 2, width, height, radius, theme.edge);
    const label = addText(scene, 0, 0, { fontFamily: FONT.family, fontSize: `${FONT.fireSize}px`, fontStyle: 'bold', color: theme.fireText, rtl: text.dir === 'rtl', padding: { top: 8, bottom: 8 } })
      .setText(text.t('fire.button')).setOrigin(0.5);
    const root = scene.add.container(VIEW.width / 2, y, [pill, label]);
    scene.add.zone(VIEW.width / 2, y, width, height).setInteractive().on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.finger = pointer;
      this.since = pointer.downTime;
      scene.tweens.killTweensOf(root);
      root.setScale(FIRE_BAR.pressedScale);
      scene.tweens.add({ targets: root, scale: 1, duration: FIRE_BAR.pressMs });
    });
  }

  /** Whether this finger went down on the bar; pointers are reused, so the moment counts too. */
  owns(pointer: Phaser.Input.Pointer): boolean {
    return pointer === this.finger && pointer.downTime === this.since;
  }

  isPressed(): boolean {
    return this.finger !== null && this.finger.isDown && this.owns(this.finger);
  }
}
