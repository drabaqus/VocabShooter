import type { GameMode, ModeContext } from './modes/GameMode';
import type { Question } from './types';
import { advanceBullets, type Bullet } from './bullets';

export type Phase = 'idle' | 'falling' | 'feedback' | 'over';

export interface SessionState {
  readonly phase: Phase;
  readonly score: number;
  /** Questions answered right so far. */
  readonly correct: number;
  readonly streak: number;
  readonly questionIndex: number;
  readonly question: Question | null;
  /** How far the options have fallen: 0 at the top, 1 at the bottom. */
  readonly progress: number;
  /** Where the cannon is, in lane units (lane i spans i..i+1); it fires from there while the trigger is held. */
  readonly cannonX: number;
  /** Hits taken by each lane's option in the current question. */
  readonly hits: readonly number[];
  readonly bullets: readonly Bullet[];
}

export type SessionEvent =
  | { readonly type: 'question'; readonly question: Question; readonly fallMs: number }
  | { readonly type: 'fired'; readonly x: number }
  | { readonly type: 'hit'; readonly lane: number; readonly hits: number; readonly hitsNeeded: number }
  | { readonly type: 'correct'; readonly lane: number; readonly points: number }
  | { readonly type: 'wrong'; readonly lane: number; readonly correctLane: number }
  | { readonly type: 'missed'; readonly correctLane: number }
  | { readonly type: 'gameOver'; readonly score: number; readonly correct: number; readonly answered: number };

/**
 * The whole game loop as plain data: the UI calls tick() every frame, aim() and setTrigger() on input,
 * then draws state and reacts to the returned events. No timers or rendering here.
 */
export class GameSession {
  private s: SessionState;
  private fallMs = 1;
  private feedbackLeftMs = 0;
  private fireCooldownMs = 0;
  private triggerHeld = false;
  private nextBulletId = 0;
  /** Where the player points; the cannon glides there. */
  private aimX: number;
  private readonly recent: string[] = [];

  constructor(
    private readonly mode: GameMode,
    private readonly ctx: ModeContext,
  ) {
    const { laneCount } = ctx.rules;
    this.s = {
      phase: 'idle',
      score: 0,
      correct: 0,
      streak: 0,
      questionIndex: -1,
      question: null,
      progress: 0,
      cannonX: laneCount / 2,
      hits: new Array<number>(laneCount).fill(0),
      bullets: [],
    };
    this.aimX = this.s.cannonX;
  }

  get state(): SessionState {
    return this.s;
  }

  get wordsPerRound(): number {
    return this.ctx.rules.wordsPerRound;
  }

  start(): SessionEvent[] {
    if (this.s.phase !== 'idle') return [];
    return this.nextQuestion();
  }

  /** Point the cannon anywhere across the field, in lane units; clamped to the field. */
  aim(x: number): void {
    if (!Number.isFinite(x)) return;
    this.aimX = Math.min(this.ctx.rules.laneCount, Math.max(0, x));
  }

  /** Bullets are fired only while the trigger is held. Safe to call every frame. */
  setTrigger(held: boolean): void {
    if (held && !this.triggerHeld) this.fireCooldownMs = this.ctx.rules.triggerDelayMs;
    this.triggerHeld = held;
  }

  tick(dtMs: number): SessionEvent[] {
    const dt = Math.min(Math.max(dtMs, 0), this.ctx.rules.maxTickMs);
    // The cannon also moves between questions, so the player can get into position.
    if (this.s.phase !== 'over') this.glide(dt);
    if (this.s.phase === 'falling') return this.fall(dt);
    if (this.s.phase === 'feedback') {
      this.feedbackLeftMs -= dt;
      if (this.feedbackLeftMs <= 0) return this.isRoundDone() ? this.finish() : this.nextQuestion();
    }
    return [];
  }

  private glide(dt: number): void {
    const reach = (this.ctx.rules.cannonSpeed * dt) / 1000;
    const offset = this.aimX - this.s.cannonX;
    if (offset === 0) return;
    const cannonX = Math.abs(offset) <= reach ? this.aimX : this.s.cannonX + Math.sign(offset) * reach;
    this.s = { ...this.s, cannonX };
  }

  private fall(dt: number): SessionEvent[] {
    const rules = this.ctx.rules;
    const events: SessionEvent[] = [];
    const progress = Math.min(1, this.s.progress + dt / this.fallMs);

    const bullets = [...this.s.bullets];
    if (this.triggerHeld) this.fireCooldownMs -= dt;
    while (this.triggerHeld && this.fireCooldownMs <= 0) {
      // A bullet fired part-way through this tick has already flown for the rest of it.
      const flownMs = -this.fireCooldownMs;
      bullets.push({ id: this.nextBulletId++, x: this.s.cannonX, y: rules.cannonPosition + (rules.bulletSpeed * flownMs) / 1000 });
      events.push({ type: 'fired', x: this.s.cannonX });
      this.fireCooldownMs += rules.fireIntervalMs;
    }

    const step = advanceBullets(bullets, (rules.bulletSpeed * dt) / 1000, {
      hitLine: progress + rules.targetHalfHeight,
      targetHalfWidth: rules.targetHalfWidth,
      exitY: rules.bulletExitY,
    });
    const hits = [...this.s.hits];
    const hitsNeeded = this.s.question?.hitsNeeded ?? Infinity;
    this.s = { ...this.s, progress, bullets: step.flying, hits };
    for (const lane of step.hitLanes) {
      const count = (hits[lane] ?? 0) + 1;
      hits[lane] = count;
      events.push({ type: 'hit', lane, hits: count, hitsNeeded });
      if (count >= hitsNeeded) return [...events, ...this.answer(lane)];
    }

    if (progress >= 1) {
      events.push({ type: 'missed', correctLane: this.s.question?.correctLane ?? 0 });
      this.countMistake();
    }
    return events;
  }

  private answer(lane: number): SessionEvent[] {
    const q = this.s.question;
    if (q === null) return [];
    if (lane === q.correctLane) {
      const streak = this.s.streak + 1;
      const points = this.mode.pointsForCorrect(streak, this.ctx.rules);
      this.s = { ...this.s, score: this.s.score + points, correct: this.s.correct + 1, streak };
      this.enterFeedback(this.ctx.rules.feedbackMs);
      return [{ type: 'correct', lane, points }];
    }
    this.countMistake();
    return [{ type: 'wrong', lane, correctLane: q.correctLane }];
  }

  private isRoundDone(): boolean {
    return this.s.questionIndex + 1 >= this.ctx.rules.wordsPerRound;
  }

  private countMistake(): void {
    this.s = { ...this.s, streak: 0 };
    this.enterFeedback(this.ctx.rules.mistakeFeedbackMs);
  }

  private enterFeedback(durationMs: number): void {
    this.s = { ...this.s, phase: 'feedback', bullets: [] };
    this.feedbackLeftMs = durationMs;
  }

  private nextQuestion(): SessionEvent[] {
    const question = this.mode.nextQuestion(this.ctx, this.recent);
    if (question === null) return this.finish();
    this.recent.push(question.itemId);
    if (this.recent.length > this.ctx.rules.noRepeatWindow) this.recent.shift();

    const questionIndex = this.s.questionIndex + 1;
    this.fallMs = Math.max(1, this.mode.fallDurationMs(questionIndex, this.ctx.rules));
    this.fireCooldownMs = this.ctx.rules.firstShotDelayMs;
    const hits = new Array<number>(this.ctx.rules.laneCount).fill(0);
    this.s = { ...this.s, phase: 'falling', question, questionIndex, progress: 0, hits, bullets: [] };
    return [{ type: 'question', question, fallMs: this.fallMs }];
  }

  private finish(): SessionEvent[] {
    this.s = { ...this.s, phase: 'over', bullets: [] };
    return [{ type: 'gameOver', score: this.s.score, correct: this.s.correct, answered: this.s.questionIndex + 1 }];
  }
}
