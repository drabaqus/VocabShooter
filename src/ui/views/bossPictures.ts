const files = import.meta.glob<string>('./bosses/*.svg', { query: '?url', import: 'default', eager: true });

/** Pictures by boss id; a new boss only needs its file. */
export const BOSS_PICTURES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice('./bosses/'.length, -'.svg'.length), url]),
);

export const bossTexture = (id: string): string => `boss-${id}`;
