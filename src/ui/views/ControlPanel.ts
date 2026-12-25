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

/** Two buttons below the field: one thumb moves the cannon, the other fires. Every place of the panel belongs to one of them. */
export class ControlPanel {
  private readonly bar: SteerBar;
  /** Fingers that went down on the panel; pointers are reused, so the moment counts too. */
  private readonly fingers = new Map<Phaser.Input.Pointer, number>();
  private steering: Phaser.Input.Pointer | null = null;
  private firing: Phaser.Input.Pointer | null = null;

  constructor(scene: Phaser.Scene, text: UiText, theme: CanvasTheme, side: FireSide, laneCount: number, private readonly actions: PanelActions) {
    const { height, margin, gap } = CONTROL_PANEL;
    const width = VIEW.width / scene.cameras.main.zoom;
    const left = (VIEW.width - width) / 2;
    const y = VIEW.height + height / 2;
    const fireWidth = margin + FIRE_BUTTON.radius * 2 + gap / 2;
    const steerWidth = width - fireWidth;
    const isLeft = side === 'left';
    const fireX = isLeft ? left + margin + FIRE_BUTTON.radius : left + width - margin - FIRE_BUTTON.radius;
    const steerLeft = isLeft ? left + fireWidth : left;

    const button = new FireButton(scene, text, theme, fireX, y);
    this.bar = new SteerBar(scene, theme, steerLeft + (isLeft ? gap / 2 : margin), y, steerWidth - margin - gap / 2, laneCount);
    this.zone(scene, isLeft ? left : left + steerWidth, fireWidth, (pointer) => {
      this.firing = pointer;
      if (this.steering === pointer) this.steering = null;
      button.press();
      actions.fire();
    });
    this.zone(scene, steerLeft, steerWidth, (pointer) => {
      this.steering = pointer;
      if (this.firing === pointer) this.firing = null;
      this.steer(pointer);
    });
    scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer === this.steering && pointer.isDown && this.owns(pointer)) this.steer(pointer);
    });
  }

  private zone(scene: Phaser.Scene, left: number, width: number, onDown: (pointer: Phaser.Input.Pointer) => void): void {
    scene.add.zone(left, VIEW.height, width, CONTROL_PANEL.height).setOrigin(0).setInteractive().on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.fingers.set(pointer, pointer.downTime);
      onDown(pointer);
    });
  }

  private steer(pointer: Phaser.Input.Pointer): void {
    this.actions.steer(this.bar.laneXAt(pointer.camera?.getWorldPoint(pointer.x, pointer.y).x ?? pointer.worldX));
  }

  owns(pointer: Phaser.Input.Pointer): boolean {
    return this.fingers.get(pointer) === pointer.downTime;
  }

  /** Whether a finger stays on the fire button; asked rather than tracked, so a cancelled touch cannot leave it firing. */
  isFiring(): boolean {
    return this.firing !== null && this.firing.isDown && this.owns(this.firing);
  }

  follow(laneX: number): void {
    this.bar.follow(laneX);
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
