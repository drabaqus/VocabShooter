import type { WordPack } from '../core/types';
import { migratePack } from './migrations';
import { validatePack } from './validatePack';

export type ContentLogger = (message: string) => void;

/**
 * Turns raw JSON (keyed by source name) into usable packs. Never throws: anything
 * broken is logged and left out, so one bad file cannot stop the game.
 */
export function loadPacks(sources: Readonly<Record<string, unknown>>, log: ContentLogger): WordPack[] {
  const packs: WordPack[] = [];
  for (const [source, raw] of Object.entries(sources)) {
    const migrated = migratePack(raw);
    if (!migrated.ok) {
      log(`[content] ${source}: ${migrated.error}; pack skipped`);
      continue;
    }
    const { pack, issues } = validatePack(migrated.data);
    for (const issue of issues) log(`[content] ${source}: ${issue}`);
    if (pack !== null) packs.push(pack);
  }
  return packs;
}
