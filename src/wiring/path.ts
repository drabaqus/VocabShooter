import { BOSSES, type BossId } from '../config/bosses';
import { LANDS, MAP_LANDS, PATH_RULES, STEP_KINDS, type StepKind } from '../config/path';
import { isGoalReached, placeOnPath, type StepResult, type VarietyRules } from '../core';
import type { LandView } from '../ui/landsSheet';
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

/** The lands around the player. */
export function landViews(done: number): readonly LandView[] {
  const { landIndex } = placeOnPath(done, LAND_SIZES);
  const lands: LandView[] = [];
  for (let index = 0, start = 0; index <= landIndex + MAP_LANDS.ahead; index++) {
    const state = index < landIndex ? 'done' : index === landIndex ? 'current' : 'ahead';
    if (index >= landIndex - MAP_LANDS.behind) lands.push({ ...pathView(state === 'current' ? done : start), state });
    start += LAND_SIZES[index % LAND_SIZES.length] ?? 0;
  }
  return lands;
}

export const isStepPassed = (step: PathStep, result: StepResult): boolean => isGoalReached(STEP_KINDS[step.kind].goal, result);

export const rewardFor = (step: PathStep): number => (step.kind === 'boss' ? PATH_RULES.coinsForBoss : PATH_RULES.coinsForStep);

/** Rules of a fight; the player may make as many mistakes in every lap. */
export function bossRules({ boss, lap }: PathStep): { readonly wordsPerRound: number; readonly variety: Partial<VarietyRules> } {
  const { words, variety } = BOSSES[boss];
  const extra = Math.min(PATH_RULES.maxExtraHealth, lap * PATH_RULES.healthPerLap);
  return { wordsPerRound: words + extra, variety: { ...variety, bossId: boss, bossHealth: variety.bossHealth + extra } };
}
