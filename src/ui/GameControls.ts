import Phaser from 'phaser';
import type { GameSession } from '../core/session';
import type { UiText } from '../core/text';
import { FIRING, type FireSide, type FiringChoice } from '../config/game';
import type { CanvasTheme } from '../config/theme';
import type { LaneLayout } from './LaneLayout';
import { ControlPanel, fitView } from './views/ControlPanel';

/** Turns fingers and keys into aiming and firing; the ways to fire are in config/game.ts. */
export class GameControls {
  private readonly panel: ControlPanel | null;
  /** A finger that pressed a button must not aim or fire as well. */
  private busyPointer: Phaser.Input.Pointer | null = null;
  private readonly arrows: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
  private readonly fireKey: Phaser.Input.Keyboard.Key | undefined;
  private steering = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly session: GameSession,
    private readonly lanes: LaneLayout,
    text: UiText,
    theme: CanvasTheme,
    private readonly firing: FiringChoice,
    side: FireSide,
  ) {
    const { hasPanel, field } = FIRING[firing];
    fitView(scene, hasPanel);
    this.panel = !hasPanel ? null : new ControlPanel(scene, text, theme, side, lanes.laneCount, {
      fire: () => session.tapTrigger(),
      steer: (x) => session.aim(x),
    });
    scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p !== this.busyPointer) this.panel?.press(p);
      if (this.aimAt(p) && field === 'tap') session.tapTrigger();
    });
    scene.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      this.panel?.move(p);
      this.aimAt(p);
    });
    scene.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (p === this.busyPointer) this.busyPointer = null;
    });
    scene.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.aimByKey(e.key));
    this.arrows = scene.input.keyboard?.createCursorKeys();
    this.fireKey = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    if (field !== 'hold') this.fireKey?.on('down', () => session.tapTrigger());
  }

  /** This finger is on something else until it is lifted. */
  ignore(pointer: Phaser.Input.Pointer): void {
    this.busyPointer = pointer;
  }

  update(): void {
    this.steerByArrows();
    this.session.setTrigger(this.isHeld());
    this.panel?.update(this.session.state.cannonX);
  }

  /** The cannon follows a finger on the field. False when the finger does not aim. */
  private aimAt(p: Phaser.Input.Pointer): boolean {
    if (FIRING[this.firing].field === 'none' || !p.isDown || p === this.busyPointer) return false;
    // The field may be drawn smaller than the canvas.
    this.session.aim(this.lanes.toLaneX(this.scene.cameras.main.getWorldPoint(p.x, p.y).x));
    return true;
  }

  /** Asked every frame rather than tracked by events, so a cancelled touch cannot leave it firing. */
  private isHeld(): boolean {
    if (this.fireKey?.isDown || this.panel?.isFiring()) return true;
    return FIRING[this.firing].field !== 'none' && this.scene.input.manager.pointers.some((p) => p.isDown && p !== this.busyPointer);
  }

  /** Digit keys send the cannon to the middle of a lane. */
  private aimByKey(key: string): void {
    const digit = Number.parseInt(key, 10);
    if (digit >= 1 && digit <= this.lanes.laneCount) this.session.aim(digit - 0.5);
  }

  /** Holding an arrow key slides the cannon until the key is released. */
  private steerByArrows(): void {
    const direction = Number(this.arrows?.right.isDown ?? false) - Number(this.arrows?.left.isDown ?? false);
    if (direction !== 0) this.session.aim(direction > 0 ? this.lanes.laneCount : 0);
    else if (this.steering) this.session.aim(this.session.state.cannonX);
    this.steering = direction !== 0;
  }
}
