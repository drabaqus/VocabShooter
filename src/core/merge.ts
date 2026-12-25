import type { FarmState } from './farm';
import type { DailyProgress, WordRecord } from './learning';

/** Joining the progress of two devices. Nothing earned on either of them is lost. */

export type WordMemory = Readonly<Record<string, WordRecord>>;

/** The device that asked a word last knows best how well it is remembered. */
export function mergeWords(a: WordMemory, b: WordMemory): WordMemory {
  const merged = new Map(Object.entries(a));
  for (const [id, record] of Object.entries(b)) {
    const other = merged.get(id);
    const latest = other === undefined || record.lastSeen > other.lastSeen ? record : other;
    merged.set(id, { ...latest, firstSeen: Math.min(record.firstSeen, other?.firstSeen ?? record.firstSeen) });
  }
  return Object.fromEntries(merged);
}

export function mergeDaily(a: DailyProgress, b: DailyProgress): DailyProgress {
  const [early, late] = a.goalDay <= b.goalDay ? [a, b] : [b, a];
  const latest = a.day === b.day ? { day: a.day, correct: Math.max(a.correct, b.correct) } : a.day > b.day ? a : b;
  // Days without a goal between the two streaks; shields may bridge them, as on one device.
  const gap = Math.max(0, late.goalDay - late.streak - early.goalDay);
  const isJoined = early.streak > 0 && gap <= early.shields;
  return {
    day: latest.day,
    correct: latest.correct,
    goalDay: late.goalDay,
    streak: isJoined ? Math.max(late.streak, late.goalDay - early.goalDay - gap + early.streak) : late.streak,
    shields: Math.max(late.shields, early.shields - (isJoined ? gap : 0)),
  };
}

/** The higher number of each id. */
const highest = (a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): Record<string, number> =>
  Object.fromEntries(union(Object.keys(a), Object.keys(b)).map((id) => [id, Math.max(a[id] ?? 0, b[id] ?? 0)]));

const union = (a: readonly string[], b: readonly string[]): string[] => [...new Set([...a, ...b])];

/** With a common past, what each device earned and spent since counts; without one, summing up would pay twice. */
function mergeCoins(a: number, b: number, base: number | undefined): number {
  return base === undefined ? Math.max(a, b) : Math.max(0, a + b - base);
}

/** `base` is the farm both had when they last met. */
export function mergeFarm(a: FarmState, b: FarmState, base?: FarmState): FarmState {
  const latest = b.ordersDay > a.ordersDay ? b : a;
  return {
    coins: mergeCoins(a.coins, b.coins, base?.coins),
    owned: union(a.owned, b.owned),
    mostFlowers: Math.max(a.mostFlowers, b.mostFlowers),
    ordersDay: latest.ordersDay,
    orders: latest.orders,
    plots: union(a.plots, b.plots),
    plotFlowers: highest(a.plotFlowers, b.plotFlowers),
    watered: Math.max(a.watered, b.watered),
    ordersDone: Math.max(a.ordersDone, b.ordersDone),
    badges: union(a.badges, b.badges),
    upgrades: highest(a.upgrades, b.upgrades),
  };
}
