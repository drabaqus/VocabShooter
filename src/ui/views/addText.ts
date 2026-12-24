import type Phaser from 'phaser';

/**
 * Adds text that is drawn in its own direction on every browser. Phaser leaves the direction of
 * left-to-right text to the browser after a resize; on a right-to-left page some then draw it
 * outside its canvas and the word is missing.
 */
export function addText(scene: Phaser.Scene, x: number, y: number, style: Phaser.Types.GameObjects.Text.TextStyle): Phaser.GameObjects.Text {
  const label = scene.add.text(x, y, '', style);
  const textStyle = label.style;
  const syncFont = textStyle.syncFont.bind(textStyle);
  // Phaser calls this after every resize, right before drawing.
  textStyle.syncFont = (canvas, context) => {
    syncFont(canvas, context);
    context.direction = label.style.rtl ? 'rtl' : 'ltr';
  };
  return label;
}
