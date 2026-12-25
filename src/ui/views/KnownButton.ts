import Phaser from 'phaser';
import type { UiText } from '../../core/text';
import type { CanvasTheme } from '../../config/theme';
import { FONT, KNOWN, SKIP } from '../../config/layout';
import { addText } from './addText';

/** Beside the prompt: the player knows this word and wants another one. */
export function addKnownButton(scene: Phaser.Scene, text: UiText, theme: CanvasTheme, onTap: (pointer: Phaser.Input.Pointer) => void): void {
  const { x, y, width, height } = KNOWN;
  scene.add.graphics().fillStyle(theme.pill, 1).fillRoundedRect(x - width / 2, y - height / 2, width, height, height / 3)
    .lineStyle(SKIP.line, theme.icon, 1).strokeRoundedRect(x - width / 2, y - height / 2, width, height, height / 3);
  addText(scene, x, y, { fontFamily: FONT.family, fontSize: `${FONT.knownSize}px`, fontStyle: 'bold', color: theme.text, rtl: text.dir === 'rtl', padding: { top: 6, bottom: 6 } })
    .setText(text.t('known.skip')).setOrigin(0.5);
  scene.add.zone(x, y, width, KNOWN.touchHeight).setInteractive().on('pointerdown', onTap);
}
