import { BOSSES, type BossId } from '../config/bosses';
import { LANDS, PATH_RULES, STEP_KINDS, type StepKind } from '../config/path';
import { isGoalReached, placeOnPath, type StepResult, type VarietyRules } from '../core';
import type { PathView } from '../ui/pathMap';

export interface PathStep {
  readonly kind: StepKind;
  readonly boss: BossId;
  readonly lap: number;
}

const LAND_SIZES = LANDS.map(({ steps }) => steps.length);

/** The step a player plays next who has finished `done` steps. */
export function stepAt(done: number): PathStep {
  const { land, lap, step } = placeOnPath(done, LAND_SIZES);
  const { steps, boss } = LANDS[land] ?? LANDS[0];
  return { kind: steps[step] ?? 'normal', boss, lap };
}

export function pathView(done: number): PathView {
  const { landIndex, land, step } = placeOnPath(done, LAND_SIZES);
  const { id, steps, boss } = LANDS[land] ?? LANDS[0];
  return { landNumber: landIndex + 1, landId: id, bossId: boss, current: step, steps: steps.map((kind) => ({ kind, icon: STEP_KINDS[kind].icon })) };
}

export const isStepPassed = (step: PathStep, result: StepResult): boolean => isGoalReached(STEP_KINDS[step.kind].goal, result);

export const rewardFor = (step: PathStep): number => (step.kind === 'boss' ? PATH_RULES.coinsForBoss : PATH_RULES.coinsForStep);

/** Rules of a fight; the player may make as many mistakes in every lap. */
export function bossRules({ boss, lap }: PathStep): { readonly wordsPerRound: number; readonly variety: Partial<VarietyRules> } {
  const { words, variety } = BOSSES[boss];
  const extra = Math.min(PATH_RULES.maxExtraHealth, lap * PATH_RULES.healthPerLap);
  return { wordsPerRound: words + extra, variety: { ...variety, bossId: boss, bossHealth: variety.bossHealth + extra } };
}
