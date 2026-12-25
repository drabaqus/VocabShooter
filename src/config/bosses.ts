import type { VarietyRules } from '../core/variety';

/** What makes a boss different; its picture is src/ui/views/bosses/<id>.webp. */
export const BOSSES = {
  /** Its options hold still more often, but its shield only breaks after right answers in a row. */
  stone: { words: 14, variety: { bossHealth: 7, bossShield: 3, swapShare: 0.25 } },
  /** Its options fade while they fall. */
  ghost: { words: 12, variety: { bossHealth: 8, swapShare: 0, fade: { from: 0.3, to: 0.55, least: 0.06 } } },
  /** Its options trade places all the time. */
  whirl: { words: 12, variety: { bossHealth: 8, swapShare: 1, swapStarts: [0.12, 0.32, 0.52], firstSwapQuestion: 0 } },
} as const satisfies Record<string, { readonly words: number; readonly variety: Partial<VarietyRules> & { readonly bossHealth: number } }>;

export type BossId = keyof typeof BOSSES;
