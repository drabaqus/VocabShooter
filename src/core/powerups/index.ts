import type { PowerUp } from './PowerUp';

export type { PowerUp } from './PowerUp';

/** Registry of id → power-up. Empty in the MVP; add entries as power-ups are built. */
export const powerUps: ReadonlyMap<string, PowerUp> = new Map<string, PowerUp>();

export function getPowerUp(id: string): PowerUp | undefined {
  return powerUps.get(id);
}
