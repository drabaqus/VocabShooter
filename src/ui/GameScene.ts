import Phaser from 'phaser';
import type { BossResult, GameSession, SessionEvent } from '../core/session';
import type { UiText } from '../core/text';
import type { AudioService } from '../services/AudioService';
import { optionWidth } from '../config/layout';
import { COUNTDOWN_SECONDS, HIT_PITCH_RISE, type SoundId } from '../config/sounds';
import { CANVAS_THEMES, type ThemeId } from '../config/theme';
import { SPEECH } from '../config/speech';
import { LaneLayout } from './LaneLayout';
import { Banner } from './views/Banner';
import { Boss } from './views/Boss';
import { Field } from './views/Field';
import { Hud } from './views/Hud';
import { PowerMeter } from './views/PowerMeter';
import { TargetRow } from './views/TargetRow';
import { createTextures } from './views/textures';

export interface GameSceneDeps {
  readonly text: UiText;
  readonly audio: AudioService;
  readonly laneCount: number;
  /** Asked at the start of every round. */
  theme(): ThemeId;
  createSession(): GameSession;
  /** Says a word aloud. */
  /** Resolves to false when nothing could be heard. */
  sayWord(itemId: string): Promise<boolean>;
  onMenu(): void;
  onAnswer(itemId: string, correct: boolean): void;
  onGameOver(score: number, correct: number, answered: number, boss: BossResult): void;
}

export const GAME_SCENE_KEY = 'game';

/** Draws a GameSession and feeds it input; all rules live in core. */
export class GameScene extends Phaser.Scene {
  private session!: GameSession;
  private lanes!: LaneLayout;
  private field!: Field;
  private targets!: TargetRow;
  private hud!: Hud;
  private boss!: Boss;
  private banner!: Banner;
  private meter!: PowerMeter;
  private arrows: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
  private fireKey: Phaser.Input.Keyboard.Key | undefined;
  private steering = false;
  private lastSecond: number | null = null;

  constructor(private readonly deps: GameSceneDeps) {
    super(GAME_SCENE_KEY);
  }

  create(): void {
    this.lanes = new LaneLayout(this.deps.laneCount);
    const themeId = this.deps.theme();
    const theme = CANVAS_THEMES[themeId];
    createTextures(this, optionWidth(this.deps.laneCount), themeId);
    this.field = new Field(this, this.lanes, theme, () => this.sayPrompt());
    this.boss = new Boss(this, this.deps.text, theme);
    this.targets = new TargetRow(this, this.lanes, theme);
    this.hud = new Hud(this, this.deps.text, theme, () => this.deps.onMenu());
    this.session = this.deps.createSession();
    this.meter = new PowerMeter(this, theme, this.session.streakForPower);
    this.banner = new Banner(this, this.deps.text, theme);

    // The cannon follows the finger; update() keeps it firing while the finger is down.
    const aimAtPointer = (p: Phaser.Input.Pointer): void => {
      if (p.isDown) this.session.aim(this.lanes.toLaneX(p.x));
    };
    this.input.on('pointerdown', aimAtPointer);
    this.input.on('pointermove', aimAtPointer);
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.aimByKey(e.key));

    this.arrows = this.input.keyboard?.createCursorKeys();
    this.fireKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.steering = false;

    this.handle(this.session.start());
  }

  update(_time: number, delta: number): void {
    this.steerByArrows();
    this.session.setTrigger(this.isFiring());
    this.handle(this.session.tick(delta));
    const state = this.session.state;
    this.field.drawCannon(state.cannonX);
    this.field.drawBullets(state.bullets);
    this.boss.follow(this.targets.place(state.progress, state.centres));
    this.meter.update(state.powerCharge, state.power?.icon ?? null);
    const secondsLeft = state.timeLeftMs === null ? null : Math.ceil(state.timeLeftMs / 1000);
    this.hud.update(state.score, state.questionIndex + 1, this.session.wordsPerRound, secondsLeft);
    if (secondsLeft !== null && secondsLeft !== this.lastSecond && secondsLeft > 0 && secondsLeft <= COUNTDOWN_SECONDS) this.playSound('tick');
    this.lastSecond = secondsLeft;
  }

  /** Asked every frame rather than tracked by events, so a cancelled touch cannot leave it firing. */
  private isFiring(): boolean {
    return (this.fireKey?.isDown ?? false) || this.input.manager.pointers.some((p) => p.isDown);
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

  /** Says the word of a question that is asked by ear; shows it when the device stays silent. */
  private sayPrompt(): void {
    const { question, phase } = this.session.state;
    if (!question?.isSpoken || phase !== 'falling') return;
    void this.deps.sayWord(question.itemId).then((isHeard) => {
      if (!isHeard && this.session.state.question === question) this.field.revealPrompt(question.solution ?? '');
    });
  }

  private reportAnswer(correct: boolean): void {
    const question = this.session.state.question;
    if (question === null) return;
    this.deps.onAnswer(question.itemId, correct);
    if (question.solution !== undefined) this.field.revealPrompt(question.solution);
    this.time.delayedCall(SPEECH.delayMs, () => void this.deps.sayWord(question.itemId));
  }

  private playSound(id: SoundId, pitch?: number): void {
    this.deps.audio.play(id, pitch);
  }

  private handle(events: readonly SessionEvent[]): void {
    const news: string[] = [];
    for (const e of events) {
      switch (e.type) {
        case 'question':
          this.field.setPrompt(e.question.prompt, e.question.caption);
          this.targets.setQuestion(e.question, this.session.state.isGolden);
          this.targets.place(0, this.session.state.centres);
          if (this.session.state.isGolden) news.push('news.golden');
          this.sayPrompt();
          break;
        case 'power':
          this.playSound('power');
          news.push(`power.${e.power.id}`);
          for (const lane of this.session.state.removed) this.targets.remove(lane);
          break;
        case 'boss':
          this.playSound('boss');
          this.boss.appear(e.health);
          news.push('news.boss');
          break;
        case 'bossHit':
          this.boss.takeHit(e.health);
          if (e.health > 0) break;
          this.playSound('bossDown');
          news.push('news.bossDefeated');
          break;
        case 'fired':
          this.playSound('shoot');
          this.field.recoil();
          break;
        case 'hit':
          // The rising pitch tells how close the option is to breaking.
          this.playSound('hit', 1 + (e.hits / e.hitsNeeded) * HIT_PITCH_RISE);
          this.targets.showHit(e.lane, e.hits / e.hitsNeeded);
          break;
        case 'correct':
          this.reportAnswer(true);
          this.playSound('correct');
          this.targets.showResult(e.lane, e.lane);
          break;
        case 'wrong':
          this.reportAnswer(false);
          this.playSound('wrong');
          this.targets.showResult(e.correctLane, e.lane);
          break;
        case 'missed':
          this.reportAnswer(false);
          this.playSound('wrong');
          this.targets.showResult(e.correctLane, null);
          break;
        case 'gameOver':
          this.scene.pause();
          this.deps.onGameOver(e.score, e.correct, e.answered, e.boss);
          break;
      }
    }
    this.banner.show(news, this.lanes.fallY(this.session.state.progress));
  }
}
