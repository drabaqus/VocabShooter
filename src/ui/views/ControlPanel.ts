import Phaser from 'phaser';
import type { FireSide } from '../../config/game';
import { CONTROL_PANEL, FIRE_BUTTON, VIEW } from '../../config/layout';
import type { CanvasTheme } from '../../config/theme';
import type { UiText } from '../../core/text';
import { FireButton } from './FireButton';
import { SteerBar } from './SteerBar';

interface PanelActions {
  fire(): void;
  /** Lane units. */
  steer(x: number): void;
}

/** Pointers are reused, so the moment it went down belongs to a finger too. */
interface Finger {
  readonly pointer: Phaser.Input.Pointer;
  readonly since: number;
}

const isDown = (finger: Finger | null): finger is Finger => finger !== null && finger.pointer.isDown && finger.pointer.downTime === finger.since;

/** Two buttons below the field: one thumb moves the cannon, the other fires. */
export class ControlPanel {
  private readonly button: FireButton;
  private readonly bar: SteerBar;
  /** Whether a touch at this place, with no other finger down, is meant for the fire button. */
  private readonly isFireSide: (x: number) => boolean;
  private steering: Finger | null = null;
  private firing: Finger | null = null;

  constructor(private readonly scene: Phaser.Scene, text: UiText, theme: CanvasTheme, side: FireSide, laneCount: number, private readonly actions: PanelActions) {
    const { height, margin, gap } = CONTROL_PANEL;
    const width = VIEW.width / scene.cameras.main.zoom;
    const left = (VIEW.width - width) / 2;
    const y = VIEW.height + height / 2;
    const { radius } = FIRE_BUTTON;
    const barWidth = width - margin * 2 - radius * 2 - gap;
    const isLeft = side === 'left';
    const barLeft = isLeft ? left + width - margin - barWidth : left + margin;
    this.button = new FireButton(scene, text, theme, isLeft ? left + margin + radius : left + width - margin - radius, y);
    this.bar = new SteerBar(scene, theme, barLeft, y, barWidth, laneCount);
    // The whole gap belongs to the fire button: that thumb taps without looking.
    this.isFireSide = (x) => (isLeft ? x < barLeft : x > barLeft + barWidth);
  }

  /** A finger went down somewhere on the screen. */
  press(pointer: Phaser.Input.Pointer): void {
    const { x, y } = this.worldPoint(pointer);
    if (y < VIEW.height - CONTROL_PANEL.reach) return;
    const finger = { pointer, since: pointer.downTime };
    // While one thumb steers, the other can only mean to fire, wherever it lands.
    if (isDown(this.steering) || this.isFireSide(x)) {
      this.firing = finger;
      this.button.press();
      this.actions.fire();
    } else {
      this.steering = finger;
      this.move(pointer);
    }
  }

  move(pointer: Phaser.Input.Pointer): void {
    if (isDown(this.steering) && this.steering.pointer === pointer) this.actions.steer(this.bar.laneXAt(this.worldPoint(pointer).x));
  }

  private worldPoint(pointer: Phaser.Input.Pointer): Phaser.Math.Vector2 {
    // The field may be drawn smaller than the canvas.
    return this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
  }

  /** Whether a finger stays on the fire button; asked rather than tracked, so a cancelled touch cannot leave it firing. */
  isFiring(): boolean {
    return isDown(this.firing);
  }

  update(laneX: number): void {
    this.bar.follow(laneX);
    if (!this.isFiring()) this.button.release();
  }
}

/** Makes room for the panel. A tall phone has it anyway; on others the whole field shrinks a little, so nothing is covered. */
export function fitView(scene: Phaser.Scene, hasPanel: boolean): void {
  const needed = VIEW.height + (hasPanel ? CONTROL_PANEL.height : 0);
  const { width, height } = scene.scale.parentSize;
  const screen = width > 0 ? (VIEW.width * height) / width : 0;
  const canvas = Math.round(Phaser.Math.Clamp(screen, VIEW.height, needed));
  if (scene.scale.gameSize.height !== canvas) scene.scale.setGameSize(VIEW.width, canvas);
  const zoom = canvas / needed;
  // Keeps the top of the field at the top of the screen.
  scene.cameras.main.setSize(VIEW.width, canvas).setZoom(zoom).setScroll(0, canvas / 2 / zoom - canvas / 2);
}
