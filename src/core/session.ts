import type { GameMode, ModeContext } from './modes/GameMode';
import type { Question } from './types';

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
}

export type SessionEvent =
  | { readonly type: 'question'; readonly question: Question; readonly fallMs: number }
  | { readonly type: 'correct'; readonly lane: number; readonly points: number }
  | { readonly type: 'wrong'; readonly lane: number; readonly correctLane: number }
  | { readonly type: 'missed'; readonly correctLane: number }
  | { readonly type: 'gameOver'; readonly score: number; readonly answered: number };

/**
 * The whole game loop as plain data: the UI calls tick() every frame and shoot() on input,
 * then draws state and reacts to the returned events. No timers or rendering here.
 */
export class GameSession {
  private s: SessionState;
  private fallMs = 1;
  private feedbackLeftMs = 0;
  private readonly recent: string[] = [];

  constructor(
    private readonly mode: GameMode,
    private readonly ctx: ModeContext,
  ) {
    this.s = {
      phase: 'idle',
      score: 0,
      lives: ctx.rules.startLives,
      streak: 0,
      questionIndex: -1,
      question: null,
      progress: 0,
    };
  }

  get state(): SessionState {
    return this.s;
  }

  start(): SessionEvent[] {
    if (this.s.phase !== 'idle') return [];
    return this.nextQuestion();
  }

  tick(dtMs: number): SessionEvent[] {
    const dt = Math.min(Math.max(dtMs, 0), this.ctx.rules.maxTickMs);
    if (this.s.phase === 'falling') {
      const progress = this.s.progress + dt / this.fallMs;
      if (progress < 1) {
        this.s = { ...this.s, progress };
        return [];
      }
      const correctLane = this.s.question?.correctLane ?? 0;
      return [{ type: 'missed', correctLane }, ...this.loseLife({ progress: 1 })];
    }
    if (this.s.phase === 'feedback') {
      this.feedbackLeftMs -= dt;
      if (this.feedbackLeftMs <= 0) return this.s.lives > 0 ? this.nextQuestion() : this.finish();
    }
    return [];
  }

  shoot(lane: number): SessionEvent[] {
    const q = this.s.question;
    if (this.s.phase !== 'falling' || q === null) return [];
    if (!Number.isInteger(lane) || lane < 0 || lane >= q.options.length) return [];

    if (lane === q.correctLane) {
      const streak = this.s.streak + 1;
      const points = this.mode.pointsForCorrect(streak, this.ctx.rules);
      this.s = { ...this.s, score: this.s.score + points, streak, phase: 'feedback' };
      this.feedbackLeftMs = this.ctx.rules.feedbackMs;
      return [{ type: 'correct', lane, points }];
    }
    return [{ type: 'wrong', lane, correctLane: q.correctLane }, ...this.loseLife({})];
  }

  private loseLife(extra: Partial<SessionState>): SessionEvent[] {
    this.s = { ...this.s, ...extra, lives: this.s.lives - 1, streak: 0, phase: 'feedback' };
    this.feedbackLeftMs = this.ctx.rules.feedbackMs;
    return [];
  }

  private nextQuestion(): SessionEvent[] {
    const question = this.mode.nextQuestion(this.ctx, this.recent);
    if (question === null) return this.finish();
    this.recent.push(question.itemId);
    if (this.recent.length > this.ctx.rules.noRepeatWindow) this.recent.shift();

    const questionIndex = this.s.questionIndex + 1;
    this.fallMs = Math.max(1, this.mode.fallDurationMs(questionIndex, this.ctx.rules));
    this.s = { ...this.s, phase: 'falling', question, questionIndex, progress: 0 };
    return [{ type: 'question', question, fallMs: this.fallMs }];
  }

  private finish(): SessionEvent[] {
    this.s = { ...this.s, phase: 'over' };
    return [{ type: 'gameOver', score: this.s.score, answered: this.s.questionIndex + 1 }];
  }
}
