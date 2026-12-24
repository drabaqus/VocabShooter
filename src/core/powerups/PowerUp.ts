import type { GameRules } from '../types';

/** Helps the player for one question. The session applies it, the UI only shows it. */
export interface PowerUp {
  readonly id: string;
  readonly icon: string;
  /** Wrong options taken away. */
  readonly removesOptions?: number;
  modifyRules(rules: GameRules): GameRules;
}
