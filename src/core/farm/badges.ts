/** Numbers a badge can be about. */
export const BADGE_STATS = ['words', 'flowers', 'streak', 'watered', 'orders', 'plots'] as const;
export type BadgeStat = (typeof BADGE_STATS)[number];
export type BadgeStats = Readonly<Record<BadgeStat, number>>;

export interface Badge {
  readonly id: string;
  readonly icon: string;
  readonly stat: BadgeStat;
  readonly target: number;
}

/** Badges reached now but not earned before. An earned badge is kept forever. */
export function newBadges(badges: readonly Badge[], earned: readonly string[], stats: BadgeStats): readonly Badge[] {
  return badges.filter((badge) => !earned.includes(badge.id) && stats[badge.stat] >= badge.target);
}
