import { describe, expect, it } from 'vitest';
import { validatePack } from '../../src/content/validatePack';

const header = { schemaVersion: 1, id: 'p', targetLanguage: 'en', level: 'A1', topics: ['t'] };

describe('validatePack', () => {
  it('accepts a valid pack and ignores unknown fields', () => {
    const { pack, issues } = validatePack({
      ...header,
      futureField: true,
      items: [{ id: 'apple', target: { text: 'apple', pos: 'noun', audio: 'a.mp3' }, translations: { fa: 'سیب' }, image: 'x' }],
    });
    expect(issues).toEqual([]);
    expect(pack?.items[0]).toEqual({ id: 'apple', target: { text: 'apple', pos: 'noun' }, translations: { fa: 'سیب' } });
  });

  it('keeps how a word is said, when given as text', () => {
    const items = [
      { id: 'live', target: { text: 'live', spoken: ' to live ' }, translations: { fa: 'زندگی کردن' } },
      { id: 'cat', target: { text: 'cat', spoken: 7 }, translations: { fa: 'گربه' } },
    ];
    expect(validatePack({ ...header, items }).pack?.items.map((item) => item.target)).toEqual([{ text: 'live', spoken: 'to live' }, { text: 'cat' }]);
  });

  it('rejects a broken header', () => {
    expect(validatePack({ ...header, level: 'Z9', items: [] }).pack).toBeNull();
    expect(validatePack({ ...header, items: 'nope' }).pack).toBeNull();
    expect(validatePack({ ...header, id: '' , items: [] }).pack).toBeNull();
  });

  it('skips bad items and reports them', () => {
    const { pack, issues } = validatePack({
      ...header,
      items: [
        'nope',
        { id: 'a' },
        { id: 'b', target: { text: 'b' } },
        { id: 'c', target: { text: 'c' }, translations: { fa: 'ج', fi: 3 } },
        { id: 'c', target: { text: 'c2' }, translations: { fa: 'ج' } },
      ],
    });
    expect(pack?.items.map((i) => i.id)).toEqual(['c']);
    expect(pack?.items[0]?.translations).toEqual({ fa: 'ج' });
    expect(issues).toHaveLength(5);
  });

  it('defaults missing topics to an empty list', () => {
    const { schemaVersion, id, targetLanguage, level } = header;
    expect(validatePack({ schemaVersion, id, targetLanguage, level, items: [] }).pack?.topics).toEqual([]);
  });
});
