import type { Bullet } from './bullets';
import type { PowerUp } from './powerups';
import type { Question } from './types';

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
  /** Where each option's centre is now, in lane units; options are named by their starting lane. */
  readonly centres: readonly number[];
  /** Options about to trade places, so the player can wait. */
  readonly restless: readonly number[];
  /** Options taken away by a power-up or a hint. */
  readonly removed: readonly number[];
  /** The power-up at work in this question. */
  readonly power: PowerUp | null;
  /** Right answers in a row that count towards the next power-up. */
  readonly powerCharge: number;
  /** Whether this question is worth more. */
  readonly isGolden: boolean;
  /** Right answers the boss still takes; null while there is none. */
  readonly bossHealth: number | null;
  /** Right answers in a row that still break its shield; 0 when it has none. */
  readonly bossShield: number;
  /** How well the options can be read (0..1). */
  readonly visibility: number;
  /** Null when there is nothing to defend. */
  readonly plantsLeft: number | null;
  /** Null when the round has no time limit. */
  readonly timeLeftMs: number | null;
}

/** Null when there was nothing to defend. */
export type PlantsResult = { readonly saved: number; readonly total: number } | null;

/** Null when the round had no boss. */
export type BossResult = 'defeated' | 'escaped' | null;

export type SessionEvent =
  | { readonly type: 'question'; readonly question: Question; readonly fallMs: number }
  /** Comes right after its question. */
  | { readonly type: 'power'; readonly power: PowerUp }
  | { readonly type: 'boss'; readonly health: number }
  /** A mistake cost a plant; comes right after it. */
  | { readonly type: 'raid'; readonly plantsLeft: number }
  /** A mistake that would have cost a plant did not. */
  | { readonly type: 'guarded' }
  /** Comes right after its question: a wrong option is gone, because the last answer was a mistake. */
  | { readonly type: 'hint' }
  | { readonly type: 'bossHit'; readonly health: number; readonly isStrong: boolean }
  /** The shield took a right answer, or is whole again after a mistake. */
  | { readonly type: 'shield'; readonly left: number }
  /** The player said they know this word; another question follows in its place. */
  | { readonly type: 'known'; readonly itemId: string }
  | { readonly type: 'fired'; readonly x: number }
  | { readonly type: 'hit'; readonly lane: number; readonly hits: number; readonly hitsNeeded: number }
  | { readonly type: 'correct'; readonly lane: number; readonly points: number }
  | { readonly type: 'wrong'; readonly lane: number; readonly correctLane: number }
  | { readonly type: 'missed'; readonly correctLane: number }
  | { readonly type: 'gameOver'; readonly score: number; readonly correct: number; readonly answered: number; readonly boss: BossResult; readonly bossId: string | null; readonly plants: PlantsResult };
