import { PARTY_LEAST_SHARE, type PartyId } from '../config/party';
import type { BossResult } from '../core/session';

export interface RoundEnd {
  readonly boss: BossResult;
  readonly isStepPassed: boolean;
  readonly isNewBest: boolean;
  readonly correct: number;
  readonly answered: number;
}

/** Which celebration a round has earned; the greatest one wins. */
export function partyFor({ boss, isStepPassed, isNewBest, correct, answered }: RoundEnd): PartyId | null {
  if (boss === 'defeated') return 'boss';
  if (isStepPassed) return 'step';
  return isNewBest && correct > 0 && correct >= answered * PARTY_LEAST_SHARE ? 'best' : null;
}
