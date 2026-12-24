import type { WordItem } from '../types';
import type { ModeContext } from './GameMode';

export function askable({ askOnly }: ModeContext, pool: readonly WordItem[]): readonly WordItem[] {
  return askOnly === undefined ? pool : pool.filter((item) => askOnly.has(item.id));
}

/** Items not asked recently. The window shrinks for small pools so one is always left. */
export function withoutRecent(pool: readonly WordItem[], recentItemIds: readonly string[], window: number): readonly WordItem[] {
  const size = Math.min(window, pool.length - 1);
  const recent = new Set(size > 0 ? recentItemIds.slice(-size) : []);
  return pool.filter((item) => !recent.has(item.id));
}
