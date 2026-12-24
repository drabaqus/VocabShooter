import { expect, it } from 'vitest';
import { loadPacks } from '../../src/content';
import { bundledPackSources } from '../../src/content/bundled';

/** English words whose sound depends on the meaning; a voice reading them alone has to guess. */
const TWO_WAYS = new Set(('live close read wind minute permit project contract subject desert increase decrease refuse transfer '
  + 'delegate update discount reject exchange entrance house invite use tear lead bow row record present object content conduct '
  + 'produce progress protest perfect separate estimate graduate export import wound sow bass dove polish resume conflict insult '
  + 'rebel excuse abuse advocate associate appropriate moderate deliberate alternate frequent contest contrast convert upset').split(' '));

it('says how to read every English word with two pronunciations', () => {
  const packs = loadPacks(bundledPackSources, () => undefined);
  const words = packs.filter((pack) => pack.targetLanguage === 'en').flatMap((pack) => pack.items.map((item) => item.target));
  const unclear = words.filter(({ text, spoken }) => TWO_WAYS.has(text) && !spoken?.split(' ').includes(text));
  expect(unclear.map(({ text }) => text)).toEqual([]);
  // Whatever is said must contain the word that was shown.
  expect(words.filter(({ text, spoken }) => spoken !== undefined && !spoken.includes(text))).toEqual([]);
});
