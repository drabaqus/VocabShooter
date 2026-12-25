import type { StepGoal } from '../core/path';
import type { BossId } from './bosses';

/** Kinds of steps. Names are locale texts `step.<id>`, goals `step.<id>.goal`. */
export const STEP_KINDS = {
  normal: { icon: '🎯', goal: { correctShare: 0.5 } },
  defence: { icon: '🌻', goal: { plants: 1 } },
  sprint: { icon: '⏱️', goal: { correct: 6 } },
  boss: { icon: '👾', goal: { boss: true } },
} as const satisfies Record<string, { readonly icon: string; readonly goal: StepGoal }>;

export type StepKind = keyof typeof STEP_KINDS;

export interface Land {
  readonly id: string;
  readonly boss: BossId;
  readonly steps: readonly StepKind[];
}

/**
 * The lands in order; after the last one they start again with stronger bosses. The first land
 * starts with normal rounds, because the other games need words the player has met.
 * Players are stored by the number of finished steps, so only add lands at the end.
 */
export const LANDS = [
  { id: 'stone', boss: 'stone', steps: ['normal', 'normal', 'defence', 'normal', 'sprint', 'boss'] },
  { id: 'ghost', boss: 'ghost', steps: ['normal', 'sprint', 'normal', 'defence', 'normal', 'boss'] },
  { id: 'whirl', boss: 'whirl', steps: ['defence', 'normal', 'sprint', 'normal', 'defence', 'boss'] },
] as const satisfies readonly Land[];

/** Lands shown on the map around the one the player is in. */
export const MAP_LANDS = { behind: 3, ahead: 2 } as const;

export const PATH_RULES = {
  coinsForStep: 5,
  coinsForBoss: 30,
  /** Each time through all lands, bosses take this many more right answers, up to the most. */
  healthPerLap: 1,
  maxExtraHealth: 4,
} as const;
