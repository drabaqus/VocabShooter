import type { PracticeGameId } from '../config/games';
import type { GuideId } from '../config/guides';
import { stepAt } from './path';
import type { RoundKind } from './rounds';

export const guideOfGame = (id: PracticeGameId): GuideId => (id === 'battle' ? 'boss' : id);

/** The guide for a round; null for the level test, which explains itself. */
export function guideOf(kind: RoundKind): GuideId | null {
  if (kind.type === 'placement') return null;
  if (kind.type === 'step') return stepAt(kind.done).kind;
  return kind.type === 'game' ? guideOfGame(kind.id) : 'normal';
}

/** The page a player came from, to go back to when they stop a round; null for the home screen. */
export function pageOf(kind: RoundKind): string | null {
  if (kind.type === 'game') return 'practice';
  if (kind.type === 'watering') return 'garden';
  return kind.type === 'plot' ? 'plots' : null;
}
