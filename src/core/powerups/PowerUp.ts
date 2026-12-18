import type { GameRules } from '../types';

/**
 * Placeholder contract for power-ups (none ship in the MVP). A power-up changes the
 * rules for a while, e.g. slower falling; the session applies it, the UI only shows it.
 */
export interface PowerUp {
  readonly id: string;
  readonly durationMs: number;
  modifyRules(rules: GameRules): GameRules;
}
