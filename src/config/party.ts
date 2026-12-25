import type { SoundId } from './sounds';

interface Party {
  readonly sound: SoundId;
  /** Until the result shows; a tap ends it sooner. */
  readonly ms: number;
  /** Pieces of falling paper. */
  readonly pieces: number;
  readonly flowers: number;
}

/** What is worth a celebration. Their words are locale texts `party.<id>`. */
export const PARTIES = {
  step: { sound: 'victory', ms: 2600, pieces: 34, flowers: 3 },
  best: { sound: 'victory', ms: 2600, pieces: 34, flowers: 3 },
  boss: { sound: 'bigVictory', ms: 4700, pieces: 64, flowers: 8 },
} as const satisfies Record<string, Party>;

export type PartyId = keyof typeof PARTIES;

/** A best score only counts with at least this share of right answers: the first game is always the best so far. */
export const PARTY_LEAST_SHARE = 0.6;
