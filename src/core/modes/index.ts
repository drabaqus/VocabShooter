import type { GameMode } from './GameMode';
import { classicMode } from './classic';
import { recallMode } from './recall';

export type { GameMode, ModeContext } from './GameMode';
export { createPlacementMode, placedLevel } from './placement';

/** Registry of id → mode. Add a mode by adding a file and one entry here. */
export const gameModes: ReadonlyMap<string, GameMode> = new Map(
  [classicMode, recallMode].map((mode) => [mode.id, mode]),
);

export function getGameMode(id: string): GameMode | undefined {
  return gameModes.get(id);
}
