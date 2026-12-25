const files = import.meta.glob<string>('./bosses/*.webp', { query: '?url', import: 'default', eager: true });

/** Pictures by boss id; a new boss only needs its file. */
export const BOSS_PICTURES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice('./bosses/'.length, -'.webp'.length), url]),
);

export const bossTexture = (id: string): string => `boss-${id}`;

/** Bosses with a part that turns behind them; `body` replaces the still picture during the fight. */
export const TURNING_BOSSES: Readonly<Record<string, { readonly body: string; readonly blades: string } | undefined>> = {
  whirl: { body: 'windmill', blades: 'blades' },
};
