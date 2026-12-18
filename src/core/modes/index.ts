import type { GameMode } from './GameMode';
import { classicMode } from './classic';

export type { GameMode, ModeContext } from './GameMode';

/** Registry of id → mode. Add a mode by adding a file and one entry here. */
export const gameModes: ReadonlyMap<string, GameMode> = new Map([[classicMode.id, classicMode]]);

export function getGameMode(id: string): GameMode | undefined {
  return gameModes.get(id);
}
