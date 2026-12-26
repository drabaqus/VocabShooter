import type { GameMode, ModeContext } from './modes/GameMode';
import type { GameRules, Pace } from './types';
import { advanceBullets, type Bullet } from './bullets';
import { Trigger } from './trigger';
import { newVolley } from './volley';
import { planSwaps, positionsAt, restlessAt, type Swap } from './swaps';
import { pickPower, removedOptions, type PowerUp } from './powerups';
import { randomInt } from './rng';
import type { SessionEvent, SessionState } from './sessionTypes';

export type { BossResult, Phase, PlantsResult, SessionEvent, SessionState } from './sessionTypes';

const HINT = { removesOptions: 1 };

/**
 * The whole game loop as plain data: the UI calls tick() every frame, aim() and the trigger on input,
 * then draws state and reacts to the returned events. No timers or rendering here.
 */
export class GameSession {
  private s: SessionState;
  private fallMs = 1;
  private feedbackLeftMs = 0;
  private pace: Pace = { fallTime: 1, shotTime: 1 };
  private readonly trigger: Trigger;
  private nextBulletId = 0;
  /** Where the player points; the cannon glides there. */
  private aimX: number;
  private readonly asked: string[] = [];
  /** The rules of the current question; a power-up may have changed them. */
  private rules: GameRules;
  private swaps: readonly Swap[] = [];
  private waitingPower: PowerUp | null = null;
  private guardsLeft: number;
  private hintsLeft: number;
  private strongHitsLeft: number;
  private wasMistake = false;
  private readonly goldenIndex: number | null;
  /** Index of the boss's first question. */
  private readonly bossIndex: number | null;

  constructor(
    private readonly mode: GameMode,
    private readonly ctx: ModeContext,
  ) {
    const { laneCount, wordsPerRound } = ctx.rules;
    const { variety } = ctx;
    this.rules = ctx.rules;
    this.trigger = new Trigger(ctx.rules);
    const hasBoss = variety !== undefined && wordsPerRound >= variety.minWordsForBoss;
    this.bossIndex = !hasBoss ? null : variety.bossFromStart ? 0 : wordsPerRound - variety.bossHealth;
    // Before the boss, unless it is there all the time.
    this.goldenIndex = variety === undefined ? null : randomInt(ctx.rng, Math.min(variety.goldenWithin, this.bossIndex || wordsPerRound));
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
      centres: positionsAt(0, laneCount, []),
      restless: [],
      removed: [],
      power: null,
      powerCharge: Math.min(variety?.startCharge ?? 0, Math.max(0, (variety?.streakForPower ?? 0) - 1)),
      isGolden: false,
      bossHealth: null,
      bossShield: 0,
      visibility: 1,
      timeLeftMs: ctx.rules.timeLimitMs ?? null,
      plantsLeft: variety?.plants || null,
    };
    this.aimX = this.s.cannonX;
    this.guardsLeft = variety?.guards ?? 0;
    this.hintsLeft = variety?.hints ?? 0;
    this.strongHitsLeft = variety?.strongHits ?? 0;
  }

  get state(): SessionState {
    return this.s;
  }

  /** For showing what the cannon points at. */
  get targetHalfWidth(): number {
    return this.ctx.rules.targetHalfWidth;
  }

  get wordsPerRound(): number {
    return this.ctx.rules.wordsPerRound;
  }

  /** 0 when this round has no power-ups. */
  get streakForPower(): number {
    return this.ctx.variety?.streakForPower ?? 0;
  }

  /** 0 when there is nothing to defend. */
  get plants(): number {
    return this.ctx.variety?.plants ?? 0;
  }

  /** Empty when this round has no twists. */
  get bossId(): string {
    return this.ctx.variety?.bossId ?? '';
  }

  /** A test only measures; it has no twists and no way around a word. */
  get isTest(): boolean {
    return this.ctx.variety === undefined;
  }

  /** The player knows this word well: another one takes its place, and nothing is won or lost. */
  skipKnown(): SessionEvent[] {
    const { question, phase, questionIndex, power } = this.s;
    if (phase !== 'falling' || question === null || this.isTest) return [];
    this.waitingPower = power;
    this.s = { ...this.s, questionIndex: questionIndex - 1 };
    return [{ type: 'known', itemId: question.itemId }, ...this.nextQuestion()];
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

  /** Takes effect at once, also in the middle of a question. */
  setPace(pace: Pace): void {
    this.pace = pace;
  }

  /** How long the answer stays on the screen. */
  pauseMs(isCorrect: boolean): number {
    return isCorrect ? this.rules.feedbackMs : this.rules.mistakeFeedbackMs;
  }

  /** Fires again and again while held. Safe to call every frame. */
  setTrigger(held: boolean): void {
    this.trigger.hold(held);
  }

  /** One shot, as soon as the cannon is where the player points. */
  tapTrigger(): void {
    if (this.s.phase !== 'over') this.trigger.tap();
  }

  tick(dtMs: number): SessionEvent[] {
    const dt = Math.min(Math.max(dtMs, 0), this.ctx.rules.maxTickMs);
    // The cannon also moves between questions, so the player can get into position.
    if (this.s.phase !== 'over') this.glide(dt);
    if (this.s.phase === 'falling') return this.fall(dt);
    if (this.s.phase === 'feedback') {
      this.feedbackLeftMs -= dt;
      if (this.feedbackLeftMs <= 0) return this.isRoundDone() ? this.finish() : this.nextQuestion();
      return this.fireForFun(dt);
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

  /** The bullets in flight, together with those that leave in this tick. */
  private fire(dt: number, events: SessionEvent[]): Bullet[] {
    const { rules } = this;
    const bullets = [...this.s.bullets];
    for (const flownMs of this.trigger.shots(dt, rules.fireIntervalMs * this.pace.shotTime, this.s.cannonX === this.aimX)) {
      bullets.push(...newVolley(this.nextBulletId, this.s.cannonX, flownMs, rules));
      this.nextBulletId += rules.bulletsPerShot;
      events.push({ type: 'fired', x: this.s.cannonX });
    }
    return bullets;
  }

  /** While a result is shown shots fly on and hit nothing, so the cannon never feels switched off. */
  private fireForFun(dt: number): SessionEvent[] {
    const events: SessionEvent[] = [];
    const { bulletSpeed, targetHalfWidth, bulletExitY: exitY } = this.rules;
    const bullets = this.fire(dt, events);
    this.s = { ...this.s, bullets: advanceBullets(bullets, (bulletSpeed * dt) / 1000, { hitLine: exitY, centres: [], targetHalfWidth, exitY }).flying };
    return events;
  }

  private fall(dt: number): SessionEvent[] {
    const { rules } = this;
    const events: SessionEvent[] = [];
    const progress = Math.min(1, this.s.progress + dt / (this.fallMs * this.pace.fallTime));
    const timeLeftMs = this.s.timeLeftMs === null ? null : Math.max(0, this.s.timeLeftMs - dt);

    const bullets = this.fire(dt, events);
    const centres = positionsAt(progress, rules.laneCount, this.swaps);
    const step = advanceBullets(bullets, (rules.bulletSpeed * dt) / 1000, {
      hitLine: progress + rules.targetHalfHeight,
      centres: centres.map((centre, option) => (this.s.removed.includes(option) ? null : centre)),
      targetHalfWidth: rules.targetHalfWidth,
      exitY: rules.bulletExitY,
    });
    const hits = [...this.s.hits];
    const hitsNeeded = this.s.question?.hitsNeeded ?? Infinity;
    this.s = { ...this.s, progress, centres, bullets: step.flying, hits, timeLeftMs, restless: restlessAt(progress, this.swaps, this.ctx.variety?.swapWarning ?? 0), visibility: this.visibilityAt(progress) };
    for (const lane of step.hitLanes) {
      const count = (hits[lane] ?? 0) + 1;
      hits[lane] = count;
      events.push({ type: 'hit', lane, hits: count, hitsNeeded });
      if (count >= hitsNeeded) return [...events, ...this.answer(lane)];
    }

    if (progress >= 1) {
      events.push({ type: 'missed', correctLane: this.s.question?.correctLane ?? 0 });
      return [...events, ...this.countMistake()];
    }
    // The word still falling when the time is up does not count as asked.
    return timeLeftMs === 0 ? [...events, ...this.finish(this.s.questionIndex)] : events;
  }

  private answer(lane: number): SessionEvent[] {
    const { question, isGolden } = this.s;
    if (question === null) return [];
    if (lane !== question.correctLane) {
      return [{ type: 'wrong', lane, correctLane: question.correctLane }, ...this.countMistake()];
    }
    const streak = this.s.streak + 1;
    const points = this.mode.pointsForCorrect(streak, this.rules) * (isGolden ? (this.ctx.variety?.goldenFactor ?? 1) : 1);
    this.s = { ...this.s, score: this.s.score + points, correct: this.s.correct + 1, streak };
    this.chargePower();
    this.enterFeedback(this.rules.feedbackMs);
    return [{ type: 'correct', lane, points }, ...this.hitBoss()];
  }

  /** Every few right answers in a row earn a power-up for the next question. */
  private chargePower(): void {
    const { variety, rng } = this.ctx;
    if (variety === undefined) return;
    const powerCharge = this.s.powerCharge + 1;
    const isFull = powerCharge >= variety.streakForPower;
    if (isFull) this.waitingPower = pickPower(variety.powerUpIds, this.s.power?.id, rng);
    this.s = { ...this.s, powerCharge: isFull ? 0 : powerCharge };
  }

  private hitBoss(): SessionEvent[] {
    if (this.s.bossHealth === null) return [];
    if (this.s.bossShield > 0) return this.setShield(this.s.bossShield - 1);
    const isStrong = this.strongHitsLeft > 0;
    if (isStrong) this.strongHitsLeft -= 1;
    const health = Math.max(0, this.s.bossHealth - (isStrong ? 2 : 1));
    this.s = { ...this.s, bossHealth: health };
    if (health === 0) this.s = { ...this.s, score: this.s.score + (this.ctx.variety?.bossPoints ?? 0) };
    return [{ type: 'bossHit', health, isStrong }];
  }

  private setShield(bossShield: number): SessionEvent[] {
    this.s = { ...this.s, bossShield };
    return [{ type: 'shield', left: bossShield }];
  }

  private visibilityAt(progress: number): number {
    const fade = this.ctx.variety?.fade ?? null;
    if (fade === null || this.s.bossHealth === null) return 1;
    const share = Math.min(1, Math.max(0, (progress - fade.from) / (fade.to - fade.from)));
    return 1 - share * (1 - fade.least);
  }

  private isRoundDone(): boolean {
    const { questionIndex, bossHealth, timeLeftMs } = this.s;
    return questionIndex + 1 >= this.ctx.rules.wordsPerRound || bossHealth === 0 || timeLeftMs === 0;
  }

  private countMistake(): SessionEvent[] {
    this.wasMistake = true;
    this.s = { ...this.s, streak: 0, powerCharge: 0 };
    this.enterFeedback(this.rules.mistakeFeedbackMs);
    // A broken shield stays broken.
    const fullShield = this.ctx.variety?.bossShield ?? 0;
    const shield = this.s.bossShield > 0 && this.s.bossShield < fullShield ? this.setShield(fullShield) : [];
    if (!this.s.plantsLeft) return shield;
    if (this.guardsLeft > 0) {
      this.guardsLeft -= 1;
      return [...shield, { type: 'guarded' }];
    }
    const plantsLeft = this.s.plantsLeft - 1;
    this.s = { ...this.s, plantsLeft };
    return [...shield, { type: 'raid', plantsLeft }];
  }

  private enterFeedback(durationMs: number): void {
    // Options that were passing each other finish first, so the result can be read.
    const centres = positionsAt(this.s.progress, this.rules.laneCount, this.swaps, true);
    this.s = { ...this.s, phase: 'feedback', restless: [], centres, visibility: 1 };
    this.feedbackLeftMs = durationMs;
  }

  private nextQuestion(): SessionEvent[] {
    const { variety, rng } = this.ctx;
    const power = this.waitingPower;
    this.waitingPower = null;
    this.rules = power?.modifyRules(this.ctx.rules) ?? this.ctx.rules;
    const { rules } = this;
    const question = this.mode.nextQuestion({ ...this.ctx, rules, ...(this.s.question && { lastKind: this.s.question.kind }) }, this.asked);
    if (question === null) return this.finish();
    this.asked.push(question.itemId);
    const isHint = this.wasMistake && this.hintsLeft > 0;
    if (isHint) this.hintsLeft -= 1;
    this.wasMistake = false;

    const questionIndex = this.s.questionIndex + 1;
    this.fallMs = Math.max(1, this.mode.fallDurationMs(questionIndex, rules));
    this.trigger.reset();
    this.swaps = variety === undefined || questionIndex < variety.firstSwapQuestion ? [] : planSwaps(rules.laneCount, variety, rng);
    // A word may be passed over, so the boss's first question can come twice.
    const isBossNew = questionIndex === this.bossIndex && this.s.bossHealth === null;
    const bossHealth = isBossNew ? (variety?.bossHealth ?? null) : this.s.bossHealth;
    const bossShield = isBossNew ? (variety?.bossShield ?? 0) : this.s.bossShield;
    this.s = {
      ...this.s, phase: 'falling', question, questionIndex, progress: 0, restless: [], bossShield, visibility: 1, bullets: [], power, bossHealth,
      hits: new Array<number>(rules.laneCount).fill(0),
      centres: positionsAt(0, rules.laneCount, []),
      removed: removedOptions(isHint ? HINT : power, question.correctLane, rules.laneCount, rng),
      isGolden: questionIndex === this.goldenIndex,
    };
    return [
      { type: 'question', question, fallMs: this.fallMs },
      ...(power === null ? [] : [{ type: 'power', power } as const]),
      ...(isHint ? [{ type: 'hint' } as const] : []),
      ...(isBossNew && bossHealth !== null ? [{ type: 'boss', health: bossHealth } as const] : []),
    ];
  }

  private finish(answered = this.s.questionIndex + 1): SessionEvent[] {
    const { score, correct, bossHealth, plantsLeft } = this.s;
    this.s = { ...this.s, phase: 'over', bullets: [] };
    const boss = bossHealth === null ? null : bossHealth === 0 ? 'defeated' : 'escaped';
    const plants = plantsLeft === null ? null : { saved: plantsLeft, total: this.ctx.variety?.plants ?? 0 };
    return [{ type: 'gameOver', score, correct, answered, boss, bossId: boss && (this.ctx.variety?.bossId ?? null), plants }];
  }
}
