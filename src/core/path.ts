import type { BossResult, PlantsResult } from './sessionTypes';

/** What a step asks for. Everything given must be reached. */
export interface StepGoal {
  /** Share of the asked words (0..1). */
  readonly correctShare?: number;
  readonly correct?: number;
  readonly plants?: number;
  readonly boss?: true;
}

export interface StepResult {
  readonly correct: number;
  readonly answered: number;
  readonly boss: BossResult;
  readonly plants: PlantsResult;
}

export interface PathPlace {
  /** Counted from 0 and never ends, although the lands repeat. */
  readonly landIndex: number;
  /** Index in the list of lands. */
  readonly land: number;
  /** How often the player has been through all lands. */
  readonly lap: number;
  readonly step: number;
}

export function isGoalReached(goal: StepGoal, { correct, answered, boss, plants }: StepResult): boolean {
  return answered > 0
    && correct >= answered * (goal.correctShare ?? 0)
    && correct >= (goal.correct ?? 0)
    && (plants?.saved ?? 0) >= (goal.plants ?? 0)
    && (goal.boss === undefined || boss === 'defeated');
}

/** Where a player is who has finished `done` steps. `landSizes` are the steps of each land. */
export function placeOnPath(done: number, landSizes: readonly number[]): PathPlace {
  const perLap = landSizes.reduce((sum, size) => sum + size, 0);
  const steps = Math.max(0, Math.floor(done));
  if (perLap === 0) return { landIndex: 0, land: 0, lap: 0, step: 0 };
  const lap = Math.floor(steps / perLap);
  let step = steps % perLap;
  let land = 0;
  while (step >= (landSizes[land] ?? Infinity)) step -= landSizes[land++] ?? 0;
  return { landIndex: lap * landSizes.length + land, land, lap, step };
}
