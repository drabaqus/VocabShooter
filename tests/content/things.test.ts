import { describe, expect, it } from 'vitest';
import { DECORATIONS } from '../../src/config/farm';
import { HELPER_IDS } from '../../src/config/upgrades';
import { thingNames } from '../../src/content';
import { bundledPackSources, bundledThingSources } from '../../src/content/bundled';

describe('names of things on the farm', () => {
  const languages = [...new Set(Object.values(bundledPackSources).map((pack) => (pack as { targetLanguage: string }).targetLanguage))];

  it.each(languages)('%s has a name for everything', (language) => {
    const names = thingNames(bundledThingSources, language);
    for (const id of ['shed', ...DECORATIONS.map((item) => item.id), ...HELPER_IDS]) expect(names.get(id), id).toBeTruthy();
  });

  it('ignores broken files and names', () => {
    expect(thingNames({ a: null, b: { targetLanguage: 'en' } }, 'en').size).toBe(0);
    expect([...thingNames({ a: { targetLanguage: 'en', words: { bee: 'bee', tree: 3, dog: ' ' } } }, 'en')]).toEqual([['bee', 'bee']]);
  });
});
