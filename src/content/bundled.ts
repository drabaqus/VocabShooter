/**
 * Every JSON file in content/packs, content/locales and content/things is bundled automatically, so a
 * new pack or language is a new file with no code change. Keys are file paths.
 */
export const bundledPackSources: Readonly<Record<string, unknown>> = import.meta.glob(
  '../../content/packs/*.json',
  { eager: true, import: 'default' },
);

export const bundledLocaleSources: Readonly<Record<string, unknown>> = import.meta.glob(
  '../../content/locales/*.json',
  { eager: true, import: 'default' },
);

export const bundledThingSources: Readonly<Record<string, unknown>> = import.meta.glob(
  '../../content/things/*.json',
  { eager: true, import: 'default' },
);
