import { POWER_EVENT } from './power';
import Phaser from 'phaser';
import { detectDirection } from '../../core/text';
import type { Question } from '../../core/types';
import type { CanvasTheme } from '../../config/theme';
import { FONT, LAYOUT, optionWidth, TREMBLE } from '../../config/layout';
import type { LaneLayout } from '../LaneLayout';
import { addText } from './addText';
import { Butterfly } from './Butterfly';
import { crackStage } from './cracks';
import { Shatter } from './Shatter';
import { crackTexture, TEXTURES, WHOLE_FRAME, type BoxTexture } from './textures';

interface Slot {
  readonly butterfly: Butterfly;
  readonly root: Phaser.GameObjects.Container;
  readonly box: Phaser.GameObjects.Image;
  readonly crack: Phaser.GameObjects.Image;
  readonly label: Phaser.GameObjects.Text;
  /** The word in the taught language; shown once the question is answered. */
  readonly meaning: Phaser.GameObjects.Text;
}

/** The falling row of answer options, one per lane; each grows and cracks as it takes hits. */
export class TargetRow {
  private readonly slots: Slot[] = [];
  private readonly row: Phaser.GameObjects.Container;
  private readonly shatter: Shatter;
  private readonly aimFrame: Phaser.GameObjects.Image;
  private readonly maxTextWidth: number;
  /** The look of an unbroken option. */
  private face: BoxTexture = TEXTURES.target;
  private prompts: readonly string[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly lanes: LaneLayout, theme: CanvasTheme, private hasButterflies: boolean) {
    const width = optionWidth(lanes.laneCount);
    this.row = scene.add.container(0, 0);
    this.aimFrame = scene.add.image(0, 0, TEXTURES.aimFrame).setVisible(false);
    this.row.add(this.aimFrame);
    this.maxTextWidth = width - LAYOUT.targetPaddingX * 2;
    for (let lane = 0; lane < lanes.laneCount; lane++) {
      const box = scene.add.image(0, 0, TEXTURES.target, WHOLE_FRAME);
      const crack = scene.add.image(0, 0, crackTexture(1)).setVisible(false);
      const label = this.addLabel(theme.text);
      const meaning = this.addLabel(theme.prompt);
      // Each option in its own container so it scales around its own centre.
      const butterfly = new Butterfly(scene, lane);
      const root = scene.add.container(lanes.centerX(lane), 0, [box, butterfly.root, crack, label, meaning]);
      this.slots.push({ butterfly, root, box, crack, label, meaning });
      this.row.add(root);
    }
    this.shatter = new Shatter(scene, width, LAYOUT.targetHeight);
    this.row.setVisible(false);
  }

  setQuestion(question: Question, isGolden: boolean): void {
    this.scene.events.emit(POWER_EVENT, question.hitsNeeded);
    this.prompts = question.optionPrompts;
    this.face = isGolden ? TEXTURES.golden : TEXTURES.target;
    this.slots.forEach(({ butterfly, root, box, crack, label, meaning }, lane) => {
      butterfly.arrive(this.hasButterflies);
      this.write(label, question.options[lane] ?? '', FONT.optionSize);
      label.setY(LAYOUT.targetLabelY);
      meaning.setVisible(false);
      this.scene.tweens.killTweensOf(root);
      root.setY(0).setScale(1).setAlpha(1).setVisible(true);
      box.setScale(1).setTexture(this.face, WHOLE_FRAME).setVisible(true);
      crack.setVisible(false);
    });
    this.row.setVisible(true);
  }

  /** Where the row is, each option in it, and how well they can be read (0..1). Returns the row's y. */
  place(progress: number, centres: readonly number[], visibility: number): number {
    this.slots.forEach(({ root, label }, lane) => {
      root.setX(this.lanes.toPixelX(centres[lane] ?? lane + 0.5));
      label.setAlpha(visibility);
    });
    this.row.setY(this.lanes.fallY(progress));
    return this.row.y;
  }

  /** Frames the option the cannon points at; it says nothing about whether that is the right one. */
  aimAt(lane: number | null): void {
    const root = lane === null ? undefined : this.slots[lane]?.root;
    this.aimFrame.setVisible(root !== undefined);
    if (root !== undefined) this.aimFrame.setPosition(root.x, root.y).setScale(root.scaleX, root.scaleY).setAngle(root.angle);
  }

  /** Something else brings the options from now on. */
  sendButterfliesAway(): void {
    this.hasButterflies = false;
    for (const { butterfly } of this.slots) butterfly.flee();
  }

  /** Options that are about to trade places tremble, so nobody shoots the wrong one by surprise. */
  animate(lanes: readonly number[], time: number): void {
    this.slots.forEach(({ butterfly, root, box }, lane) => {
      butterfly.flap(time);
      const isRestless = lanes.includes(lane);
      root.setAngle(isRestless ? Math.sin(time / TREMBLE.beatMs) * TREMBLE.degrees : 0);
      if (isRestless) box.setTint(TREMBLE.tint);
      else box.clearTint();
    });
  }

  /** A power-up took this wrong option away. */
  remove(lane: number): void {
    const slot = this.slots[lane];
    if (slot === undefined) return;
    slot.root.setVisible(false);
    this.shatter.play(slot.root.x, this.row.y, 1, this.face);
  }

  /** share is hits so far divided by hits needed (0..1). */
  showHit(lane: number, share: number): void {
    const slot = this.slots[lane];
    if (slot === undefined) return;
    const amount = Math.min(1, share);
    const scale = 1 + LAYOUT.targetGrowMax * amount;
    this.row.bringToTop(slot.root);
    this.scene.tweens.killTweensOf(slot.root);
    // It grows upwards only: bullets stop at its lower edge, which stays where it is.
    slot.root.setScale(scale + LAYOUT.hitPunchScale).setY((-(scale - 1) * LAYOUT.targetHeight) / 2);
    this.scene.tweens.add({ targets: slot.root, scale, duration: LAYOUT.hitPunchMs, ease: 'Quad.Out' });
    // Cracks look the same on every option, so they never give the answer away.
    slot.crack.setTexture(crackTexture(crackStage(amount))).setVisible(true);
  }

  /** Breaks the chosen option and shows what every involved word means. */
  showResult(correctLane: number, chosenLane: number | null): void {
    this.slots.forEach((slot, lane) => {
      const isCorrect = lane === correctLane;
      if (!isCorrect && lane !== chosenLane) {
        slot.root.setAlpha(LAYOUT.unrelatedAlpha);
        return;
      }
      const texture = !isCorrect ? TEXTURES.wrong : chosenLane === correctLane ? TEXTURES.correct : TEXTURES.answer;
      slot.crack.setVisible(false);
      slot.box.setTexture(texture, WHOLE_FRAME);
      this.scene.tweens.killTweensOf(slot.root);
      slot.root.setScale(Math.min(slot.root.scale, 1 + LAYOUT.targetGrowMax));
      slot.box.setScale(0.93);
      this.scene.tweens.add({ targets: slot.box, scale: 1, duration: 230, ease: 'Sine.Out' });
      this.scene.tweens.add({
        targets: slot.root, y: isCorrect ? -16 : 8, duration: 170, yoyo: true, ease: 'Sine.InOut',
      });
      if (lane === chosenLane) slot.butterfly.flee();
      if (lane === chosenLane) this.shatter.play(slot.root.x, this.row.y, slot.root.scale, this.face);
      const prompt = this.prompts[lane] ?? '';
      // A letter has no meaning of its own to show.
      if (prompt === '') return;
      this.write(slot.label, slot.label.text, FONT.resultSize);
      this.write(slot.meaning, prompt, FONT.resultSize);
      slot.label.setY(LAYOUT.targetLabelY - LAYOUT.resultLineOffset);
      slot.meaning.setY(LAYOUT.targetLabelY + LAYOUT.resultLineOffset).setVisible(true);
    });
  }

  private addLabel(color: string): Phaser.GameObjects.Text {
    return addText(this.scene, 0, 0, { fontStyle: 'bold', padding: { top: 5, bottom: 5 }, fontFamily: FONT.family, fontSize: `${FONT.optionSize}px`, color }).setOrigin(0.5);
  }

  /** Long words shrink instead of overflowing their box. */
  private write(label: Phaser.GameObjects.Text, text: string, size: number): void {
    label.setScale(1);
    label.setRTL(detectDirection(text) === 'rtl');
    label.setText(text);
    label.setFontSize(size);
    if (label.width <= this.maxTextWidth) return;
    // Text width scales with font size, so one step is enough; each resize redraws the text.
    label.setFontSize(Math.max(FONT.optionMinSize, Math.floor((size * this.maxTextWidth) / label.width)));
    if (label.width > this.maxTextWidth) label.setScale(this.maxTextWidth / label.width);
  }
}
