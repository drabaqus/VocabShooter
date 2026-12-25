import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import type { CanvasTheme } from '../../config/theme';
import { FONT, LAYOUT, SKIP, VIEW } from '../../config/layout';
import { LISTEN_PAUSE_MS } from '../../config/speech';
import { addText } from './addText';

/** Under a word that is only heard: for players who cannot listen right now. */
export class SkipButton {
  private readonly root: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, text: UiText, theme: CanvasTheme, onTap: (pointer: Phaser.Input.Pointer) => void) {
    const pill = scene.add.graphics().fillStyle(theme.pill, 1).fillRoundedRect(-SKIP.width / 2, -SKIP.height / 2, SKIP.width, SKIP.height, SKIP.height / 2)
      .lineStyle(SKIP.line, theme.icon, 1).strokeRoundedRect(-SKIP.width / 2, -SKIP.height / 2, SKIP.width, SKIP.height, SKIP.height / 2);
    const label = addText(scene, 0, 0, { fontFamily: FONT.family, fontSize: `${FONT.skipSize}px`, fontStyle: 'bold', color: theme.text, rtl: text.dir === 'rtl', padding: { top: 6, bottom: 6 } })
      .setText(text.t('listen.skip', { minutes: LISTEN_PAUSE_MS / 60_000 })).setOrigin(0.5);
    // The touch area is larger than the picture, for thumbs.
    const zone = scene.add.zone(0, 0, SKIP.width, SKIP.touchHeight).setInteractive().on('pointerdown', onTap);
    this.root = scene.add.container(VIEW.width / 2, LAYOUT.captionY + SKIP.offsetY, [pill, label, zone]).setVisible(false);
  }

  show(isShown: boolean): void {
    this.root.setVisible(isShown);
  }
}
