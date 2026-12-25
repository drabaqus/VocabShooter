import Phaser from 'phaser';
import type { GameSession, SessionEvent } from '../core/session';
import type { UiText } from '../core/text';
import type { AudioService } from '../services/AudioService';
import { SPEEDS, type FiringChoice, type GameSpeed } from '../config/game';
import { optionHitAt } from '../core/bullets';
import { optionWidth } from '../config/layout';
import { COUNTDOWN_SECONDS, HIT_PITCH_RISE, type SoundId } from '../config/sounds';
import { CANVAS_THEMES, type ThemeId } from '../config/theme';
import { SPEECH } from '../config/speech';
import { LaneLayout } from './LaneLayout';
import { AimLine } from './views/AimLine';
import { Banner } from './views/Banner';
import { Boss } from './views/Boss';
import { Crows } from './views/Crows';
import { Field } from './views/Field';
import { FireBar } from './views/FireBar';
import { Hud } from './views/Hud';
import { PowerMeter } from './views/PowerMeter';
import { addKnownButton } from './views/KnownButton';
import { SkipButton } from './views/SkipButton';
import { SpeedButton } from './views/SpeedButton';
import { TargetRow } from './views/TargetRow';
import { createTextures } from './views/textures';

export type RoundResult = Extract<SessionEvent, { type: 'gameOver' }>;

export interface GameSceneDeps {
  readonly text: UiText;
  readonly audio: AudioService;
  readonly laneCount: number;
  /** Asked at the start of every round. */
  theme(): ThemeId;
  /** The cannon's look, also asked every round. */
  cannonSkin(): number;
  speed(): GameSpeed;
  /** The next one, which is then the player's choice. */
  changeSpeed(): GameSpeed;
  /** Asked every round. */
  firing(): FiringChoice;
  createSession(): GameSession;
  /** Says a word aloud. */
  /** Resolves to false when nothing could be heard. */
  sayWord(itemId: string): Promise<boolean>;
  /** Another question came; a word that is still waiting to be said is too late. */
  dropWaitingWord(): void;
  /** The player says they know this word. */
  onKnown(itemId: string): void;
  /** The player cannot listen now, so no more words are asked by ear for a while. */
  onCannotListen(): void;
  onMenu(): void;
  onAnswer(itemId: string, correct: boolean): void;
  onGameOver(result: RoundResult): void;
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
  private crows!: Crows;
  private banner!: Banner;
  private meter!: PowerMeter;
  private skip!: SkipButton;
  private aimLine!: AimLine;
  /** Null when the aiming finger fires. */
  private fireBar: FireBar | null = null;
  /** A finger that pressed a button must not fire as well. */
  private busyPointer: Phaser.Input.Pointer | null = null;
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
    createTextures(this, optionWidth(this.deps.laneCount), themeId, this.deps.cannonSkin());
    this.field = new Field(this, this.lanes, theme, (pointer) => {
      if (this.sayPrompt()) this.busyPointer = pointer;
    });
    this.skip = new SkipButton(this, this.deps.text, theme, (pointer) => this.skipListening(pointer));
    this.targets = new TargetRow(this, this.lanes, theme);
    this.hud = new Hud(this, this.deps.text, theme, () => this.deps.onMenu());
    this.session = this.deps.createSession();
    this.session.setPace(SPEEDS[this.deps.speed()]);
    this.aimLine = new AimLine(this, this.lanes);
    this.fireBar = this.deps.firing() === 'button' ? new FireBar(this, this.deps.text, theme) : null;
    const speedButton = new SpeedButton(this, theme, this.deps.speed(), (pointer) => {
      this.busyPointer = pointer;
      const speed = this.deps.changeSpeed();
      this.session.setPace(SPEEDS[speed]);
      speedButton.show(speed);
      this.showNews([`news.speed.${speed}`]);
    });
    this.boss = new Boss(this, this.deps.text, theme, this.session.bossId);
    this.crows = new Crows(this, this.lanes, this.session.plants);
    this.meter = new PowerMeter(this, theme, this.session.streakForPower);
    this.banner = new Banner(this, this.deps.text, theme);
    if (!this.session.isTest) {
      addKnownButton(this, this.deps.text, theme, (pointer) => {
        this.busyPointer = pointer;
        this.handle(this.session.skipKnown());
      });
    }

    // The cannon follows the finger; update() keeps it firing while the finger is down.
    const aimAtPointer = (p: Phaser.Input.Pointer): void => {
      if (!p.isDown || p === this.busyPointer || this.fireBar?.owns(p)) return;
      // The field may be drawn smaller than the canvas.
      this.session.aim(this.lanes.toLaneX(this.cameras.main.getWorldPoint(p.x, p.y).x));
    };
    this.input.on('pointerdown', aimAtPointer);
    this.input.on('pointermove', aimAtPointer);
    this.busyPointer = null;
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (p === this.busyPointer) this.busyPointer = null;
    });
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.aimByKey(e.key));

    this.arrows = this.input.keyboard?.createCursorKeys();
    this.fireKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.steering = false;

    this.handle(this.session.start());
  }

  update(time: number, delta: number): void {
    this.steerByArrows();
    this.session.setTrigger(this.isFiring());
    this.handle(this.session.tick(delta));
    const state = this.session.state;
    this.field.drawCannon(state.cannonX);
    this.field.drawBullets(state.bullets);
    const rowY = this.targets.place(state.progress, state.centres, state.visibility);
    this.targets.tremble(state.restless, time);
    const isFalling = state.phase === 'falling';
    const centres = state.centres.map((centre, lane) => (state.removed.includes(lane) ? null : centre));
    const aimedAt = isFalling ? optionHitAt(state.cannonX, centres, this.session.targetHalfWidth) : null;
    this.targets.aimAt(aimedAt);
    this.aimLine.draw(state.cannonX, rowY, aimedAt !== null, isFalling);
    this.boss.follow(rowY);
    this.crows.follow(rowY, state.centres, state.removed, time);
    this.meter.update(state.powerCharge, state.power?.icon ?? null);
    const secondsLeft = state.timeLeftMs === null ? null : Math.ceil(state.timeLeftMs / 1000);
    this.hud.update(state.score, state.questionIndex + 1, this.session.wordsPerRound, secondsLeft);
    if (secondsLeft !== null && secondsLeft !== this.lastSecond && secondsLeft > 0 && secondsLeft <= COUNTDOWN_SECONDS) this.playSound('tick');
    this.lastSecond = secondsLeft;
  }

  /** Asked every frame rather than tracked by events, so a cancelled touch cannot leave it firing. */
  private isFiring(): boolean {
    if (this.fireKey?.isDown) return true;
    if (this.fireBar !== null) return this.fireBar.isPressed();
    return this.input.manager.pointers.some((p) => p.isDown && p !== this.busyPointer);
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

  /** Says the word of a question that is asked by ear; shows it when the device stays silent. False for other questions. */
  private sayPrompt(): boolean {
    const { question, phase } = this.session.state;
    if (!question?.isSpoken || phase !== 'falling') return false;
    void this.deps.sayWord(question.itemId).then((isHeard) => {
      if (!isHeard && this.session.state.question === question) this.showSpokenWord();
    });
    return true;
  }

  private showSpokenWord(): void {
    this.skip.show(false);
    this.field.revealPrompt(this.session.state.question?.solution ?? '');
  }

  private skipListening(pointer: Phaser.Input.Pointer): void {
    const { question, phase } = this.session.state;
    if (!question?.isSpoken || phase !== 'falling') return;
    this.busyPointer = pointer;
    this.showSpokenWord();
    this.deps.onCannotListen();
    this.showNews(['news.listenPaused']);
  }

  private showNews(keys: readonly string[]): void {
    this.banner.show(keys, this.lanes.fallY(this.session.state.progress));
  }

  private reportAnswer(correct: boolean): void {
    const { question } = this.session.state;
    const pauseMs = this.session.pauseMs(correct);
    if (question === null) return;
    this.deps.onAnswer(question.itemId, correct);
    this.skip.show(false);
    if (question.solution !== undefined) this.field.revealPrompt(question.solution);
    if (pauseMs >= SPEECH.leastPauseMs) this.time.delayedCall(SPEECH.delayMs, () => void this.deps.sayWord(question.itemId));
  }

  private playSound(id: SoundId, pitch?: number): void {
    this.deps.audio.play(id, pitch);
  }

  private handle(events: readonly SessionEvent[]): void {
    const news: string[] = [];
    const isRaid = events.some((e) => e.type === 'raid');
    for (const e of events) {
      switch (e.type) {
        case 'known':
          this.deps.onKnown(e.itemId);
          this.playSound('pop');
          break;
        case 'question':
          this.deps.dropWaitingWord();
          this.field.setPrompt(e.question.prompt, e.question.caption);
          this.targets.setQuestion(e.question, this.session.state.isGolden);
          this.targets.place(0, this.session.state.centres, 1);
          this.crows.arrive();
          if (this.session.state.isGolden) news.push('news.golden');
          this.skip.show(this.sayPrompt());
          break;
        case 'power':
          this.playSound('power');
          news.push(`power.${e.power.id}`);
          for (const lane of this.session.state.removed) this.targets.remove(lane);
          break;
        case 'boss':
          this.playSound('boss');
          this.boss.appear(e.health, this.session.state.bossShield);
          news.push(`news.boss.${this.session.bossId}`);
          break;
        case 'hint':
          this.playSound('power');
          news.push('news.hint');
          for (const lane of this.session.state.removed) this.targets.remove(lane);
          break;
        case 'guarded':
          news.push('news.guarded');
          break;
        case 'raid':
          this.playSound('caw');
          break;
        case 'shield':
          this.boss.setShield(this.session.state.bossHealth ?? 0, e.left);
          if (e.left === 0) news.push('news.shieldDown');
          break;
        case 'bossHit':
          this.boss.takeHit(e.health);
          if (e.isStrong) news.push('news.strongHit');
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
          this.crows.leave(null, 0);
          break;
        case 'wrong':
          this.reportAnswer(false);
          this.playSound('wrong');
          this.targets.showResult(e.correctLane, e.lane);
          news.push('news.wrong');
          this.crows.leave(isRaid ? e.lane : null, this.session.state.plantsLeft ?? 0);
          break;
        case 'missed':
          this.reportAnswer(false);
          this.playSound('wrong');
          this.targets.showResult(e.correctLane, null);
          news.push('news.missed');
          this.crows.leave(isRaid ? e.correctLane : null, this.session.state.plantsLeft ?? 0);
          break;
        case 'gameOver':
          this.scene.pause();
          this.deps.onGameOver(e);
          break;
      }
    }
    this.showNews(news);
  }
}
