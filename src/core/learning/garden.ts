import { isDue, wordStatus, type LearningRules, type WordRecord } from './memory';

export const PLANT_STAGES = ['sprout', 'bud', 'flower'] as const;
export type PlantStage = (typeof PLANT_STAGES)[number];

/** A word as a plant: how well it is known, and whether it is time to review it. */
export interface Plant {
  readonly stage: PlantStage;
  readonly thirsty: boolean;
}

/** Only strong words flower, so the garden never claims more than the player really remembers. */
export function plantOf(record: WordRecord, now: number, rules: LearningRules): Plant {
  const thirsty = isDue(record, now);
  if (wordStatus(record, rules) === 'strong') return { stage: 'flower', thirsty };
  return { stage: record.stabilityDays >= rules.budStabilityDays ? 'bud' : 'sprout', thirsty };
}
