import type { GameMode, ModeContext } from './modes/GameMode';
import type { Question } from './types';
import { advanceBullets, type Bullet } from './bullets';

export type Phase = 'idle' | 'falling' | 'feedback' | 'over';

export interface SessionState {
  readonly phase: Phase;
  readonly score: number;
  readonly lives: number;
  readonly streak: number;
  readonly questionIndex: number;
  readonly question: Question | null;
  /** How far the options have fallen: 0 at the top, 1 at the bottom. */
  readonly progress: number;
  /** Lane the cannon points at; it fires there on its own. */
  readonly aimLane: number;
  /** Hits taken by each lane's option in the current question. */
  readonly hits: readonly number[];
  readonly bullets: readonly Bullet[];
}

export type SessionEvent =
  | { readonly type: 'question'; readonly question: Question; readonly fallMs: number }
  | { readonly type: 'fired'; readonly lane: number }
  | { readonly type: 'hit'; readonly lane: number; readonly hits: number }
  | { readonly type: 'correct'; readonly lane: number; readonly points: number }
  | { readonly type: 'wrong'; readonly lane: number; readonly correctLane: number }
  | { readonly type: 'missed'; readonly correctLane: number }
  | { readonly type: 'gameOver'; readonly score: number; readonly answered: number };

/**
 * The whole game loop as plain data: the UI calls tick() every frame and aim() on input,
 * then draws state and reacts to the returned events. No timers or rendering here.
 */
export class GameSession {
  private s: SessionState;
  private fallMs = 1;
  private feedbackLeftMs = 0;
  private fireCooldownMs = 0;
  private nextBulletId = 0;
  private readonly recent: string[] = [];

  constructor(
    private readonly mode: GameMode,
    private readonly ctx: ModeContext,
  ) {
    const { laneCount, startLives } = ctx.rules;
    this.s = {
      phase: 'idle',
      score: 0,
      lives: startLives,
      streak: 0,
      questionIndex: -1,
      question: null,
      progress: 0,
      aimLane: Math.floor(laneCount / 2),
      hits: new Array<number>(laneCount).fill(0),
      bullets: [],
    };
  }

  get state(): SessionState {
    return this.s;
  }

  start(): SessionEvent[] {
    if (this.s.phase !== 'idle') return [];
    return this.nextQuestion();
  }

  aim(lane: number): void {
    if (this.s.phase === 'over') return;
    if (!Number.isInteger(lane) || lane < 0 || lane >= this.ctx.rules.laneCount) return;
    this.s = { ...this.s, aimLane: lane };
  }

  tick(dtMs: number): SessionEvent[] {
    const dt = Math.min(Math.max(dtMs, 0), this.ctx.rules.maxTickMs);
    if (this.s.phase === 'falling') return this.fall(dt);
    if (this.s.phase === 'feedback') {
      this.feedbackLeftMs -= dt;
      if (this.feedbackLeftMs <= 0) return this.s.lives > 0 ? this.nextQuestion() : this.finish();
    }
    return [];
  }

  private fall(dt: number): SessionEvent[] {
    const rules = this.ctx.rules;
    const events: SessionEvent[] = [];
    const progress = Math.min(1, this.s.progress + dt / this.fallMs);

    const bullets = [...this.s.bullets];
    this.fireCooldownMs -= dt;
    while (this.fireCooldownMs <= 0) {
      // A bullet fired part-way through this tick has already flown for the rest of it.
      const flownMs = -this.fireCooldownMs;
      bullets.push({ id: this.nextBulletId++, lane: this.s.aimLane, y: rules.cannonPosition + (rules.bulletSpeed * flownMs) / 1000 });
      events.push({ type: 'fired', lane: this.s.aimLane });
      this.fireCooldownMs += rules.fireIntervalMs;
    }

    const step = advanceBullets(bullets, (rules.bulletSpeed * dt) / 1000, progress + rules.targetHalfHeight);
    const hits = [...this.s.hits];
    this.s = { ...this.s, progress, bullets: step.flying, hits };
    for (const bullet of step.hits) {
      hits[bullet.lane] = (hits[bullet.lane] ?? 0) + 1;
      events.push({ type: 'hit', lane: bullet.lane, hits: hits[bullet.lane] ?? 0 });
      if ((hits[bullet.lane] ?? 0) >= rules.hitsToSelect) return [...events, ...this.answer(bullet.lane)];
    }

    if (progress >= 1) {
      events.push({ type: 'missed', correctLane: this.s.question?.correctLane ?? 0 });
      this.loseLife();
    }
    return events;
  }

  private answer(lane: number): SessionEvent[] {
    const q = this.s.question;
    if (q === null) return [];
    if (lane === q.correctLane) {
      const streak = this.s.streak + 1;
      const points = this.mode.pointsForCorrect(streak, this.ctx.rules);
      this.s = { ...this.s, score: this.s.score + points, streak };
      this.enterFeedback();
      return [{ type: 'correct', lane, points }];
    }
    this.loseLife();
    return [{ type: 'wrong', lane, correctLane: q.correctLane }];
  }

  private loseLife(): void {
    this.s = { ...this.s, lives: this.s.lives - 1, streak: 0 };
    this.enterFeedback();
  }

  private enterFeedback(): void {
    this.s = { ...this.s, phase: 'feedback', bullets: [] };
    this.feedbackLeftMs = this.ctx.rules.feedbackMs;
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
    return [{ type: 'gameOver', score: this.s.score, answered: this.s.questionIndex + 1 }];
  }
}
