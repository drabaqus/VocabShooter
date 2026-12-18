import Phaser from 'phaser';
import type { GameSession, SessionEvent } from '../core/session';
import type { UiText } from '../core/text';
import type { AudioService } from '../services/AudioService';
import { COLORS } from '../config/layout';
import { SOUNDS } from '../config/settings';
import { LaneLayout } from './LaneLayout';
import { Field } from './views/Field';
import { Hud } from './views/Hud';
import { TargetRow } from './views/TargetRow';

export interface GameSceneDeps {
  readonly text: UiText;
  readonly audio: AudioService;
  readonly laneCount: number;
  readonly hitsToSelect: number;
  createSession(): GameSession;
  onGameOver(score: number, answered: number): void;
}

export const GAME_SCENE_KEY = 'game';

/** Draws a GameSession and feeds it input; all rules live in core. */
export class GameScene extends Phaser.Scene {
  private session!: GameSession;
  private lanes!: LaneLayout;
  private field!: Field;
  private targets!: TargetRow;
  private hud!: Hud;

  constructor(private readonly deps: GameSceneDeps) {
    super(GAME_SCENE_KEY);
  }

  create(): void {
    this.lanes = new LaneLayout(this.deps.laneCount);
    this.field = new Field(this, this.lanes);
    this.targets = new TargetRow(this, this.lanes);
    this.field.bringBulletsToTop();
    this.hud = new Hud(this, this.deps.text);
    this.session = this.deps.createSession();

    // The player only aims: touch or drag over a lane; the cannon fires on its own.
    const aimAtPointer = (p: Phaser.Input.Pointer): void => {
      if (p.isDown) this.session.aim(this.lanes.laneAt(p.x));
    };
    this.input.on('pointerdown', aimAtPointer);
    this.input.on('pointermove', aimAtPointer);
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.aimByKey(e.key));

    this.handle(this.session.start());
  }

  update(_time: number, delta: number): void {
    this.handle(this.session.tick(delta));
    const state = this.session.state;
    this.field.aimAt(state.aimLane);
    this.field.drawBullets(state.bullets);
    this.targets.setProgress(state.progress);
    this.hud.update(state.score, state.lives);
  }

  /** Digit keys pick a lane; arrow keys step left and right. */
  private aimByKey(key: string): void {
    const current = this.session.state.aimLane;
    const digit = Number.parseInt(key, 10) - 1;
    if (digit >= 0 && digit < this.lanes.laneCount) this.session.aim(digit);
    else if (key === 'ArrowLeft') this.session.aim(Math.max(0, current - 1));
    else if (key === 'ArrowRight') this.session.aim(Math.min(this.lanes.laneCount - 1, current + 1));
  }

  private handle(events: readonly SessionEvent[]): void {
    for (const e of events) {
      switch (e.type) {
        case 'question':
          this.field.setPrompt(e.question.prompt);
          this.targets.setOptions(e.question.options);
          break;
        case 'fired':
          this.deps.audio.play(SOUNDS.shoot);
          this.field.recoil();
          break;
        case 'hit':
          this.targets.showHit(e.lane, e.hits / this.deps.hitsToSelect);
          break;
        case 'correct':
          this.deps.audio.play(SOUNDS.correct);
          this.targets.mark(e.lane, COLORS.targetCorrect);
          break;
        case 'wrong':
          this.deps.audio.play(SOUNDS.wrong);
          this.targets.mark(e.lane, COLORS.targetWrong);
          this.targets.mark(e.correctLane, COLORS.targetCorrect);
          break;
        case 'missed':
          this.deps.audio.play(SOUNDS.wrong);
          this.targets.mark(e.correctLane, COLORS.targetCorrect);
          break;
        case 'gameOver':
          this.scene.pause();
          this.deps.onGameOver(e.score, e.answered);
          break;
      }
    }
  }
}
