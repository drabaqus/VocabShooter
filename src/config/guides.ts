/**
 * What the player sees before a game for the first time, and on the pause screen. Every icon is
 * one line; the lines are locale texts `guide.<id>.1`, `guide.<id>.2`, ...
 */
export const GUIDES = {
  // One for every way to fire, by its id in FIRING.
  buttons: { titleKey: 'guide.controls', icons: ['↔️', '👆', '💥'] },
  tap: { titleKey: 'guide.controls', icons: ['👆', '💥'] },
  hold: { titleKey: 'guide.controls', icons: ['👆', '🎯'] },
  normal: { titleKey: 'step.normal', icons: ['🔍', '🎯', '💛', '✓'] },
  defence: { titleKey: 'step.defence', icons: ['🐦‍⬛', '🌻', '🎯'] },
  sprint: { titleKey: 'step.sprint', icons: ['⏱️', '⚡', '🔁'] },
  boss: { titleKey: 'step.boss', icons: ['👾', '❤️', '🎁'] },
  pairs: { titleKey: 'game.pairs', icons: ['🃏', '🔗', '⭐'] },
  letters: { titleKey: 'game.letters', icons: ['🔤', '👆', '💡'] },
} as const satisfies Record<string, { readonly titleKey: string; readonly icons: readonly string[] }>;

export type GuideId = keyof typeof GUIDES;
export const GUIDE_IDS = Object.keys(GUIDES) as GuideId[];
