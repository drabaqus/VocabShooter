import type { WordItem } from '../types';

/** Items not asked recently. The window shrinks for small pools so one is always left. */
export function withoutRecent(pool: readonly WordItem[], recentItemIds: readonly string[], window: number): readonly WordItem[] {
  const size = Math.min(window, pool.length - 1);
  const recent = new Set(size > 0 ? recentItemIds.slice(-size) : []);
  return pool.filter((item) => !recent.has(item.id));
}
