import { describe, expect, it } from 'vitest';
import type { WordStatus } from '../../src/core/learning/memory';
import type { ModeContext } from '../../src/core/modes';
import { buildQuestion, questionKinds } from '../../src/core/questions';
import { createSeededRng } from '../../src/core/rng';
import type { VarietyRules } from '../../src/core/variety';
import { item, ITEMS, PLAIN_VARIETY, RULES } from '../helpers';

const banana = ITEMS[1]!;

function context(status: WordStatus | undefined, variety: Partial<VarietyRules> = {}, lastKind = '', seed = 1): ModeContext {
  const learning = { now: () => 0, record: () => undefined, newWordsLeft: () => 0, status: () => status };
  return { items: ITEMS, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(seed), learning, variety: { ...PLAIN_VARIETY, ...variety }, lastKind };
}

const build = (id: string, ctx = context('strong'), answer = banana, pool = ITEMS) => questionKinds.get(id)!.build(ctx, pool, answer);

function kindsAsked(status: WordStatus | undefined, lastKind = ''): Set<string | undefined> {
  return new Set(Array.from({ length: 60 }, (_, seed) => buildQuestion(context(status, {}, lastKind, seed), ITEMS, banana)?.kind));
}

describe('question kinds', () => {
  it('introduce new words the plain way', () => {
    expect([...kindsAsked(undefined)]).toEqual(['meaning']);
  });

  it('mix for known words, without the previous one', () => {
    expect(kindsAsked('strong')).toEqual(new Set(['meaning', 'reverse', 'listen', 'spelling']));
    expect(kindsAsked('strong', 'listen')).toEqual(new Set(['meaning', 'reverse', 'spelling']));
    expect(kindsAsked('mistake').has('spelling')).toBe(false);
  });

  it('stay plain without variety', () => {
    const { items, nativeLanguage, rules, rng, learning } = context('strong');
    expect(buildQuestion({ items, nativeLanguage, rules, rng, ...(learning && { learning }) }, ITEMS, banana)).toMatchObject({ kind: 'meaning', prompt: 'banana', hitsNeeded: RULES.hitsToSelect.strong });
  });

  it('reverse asks for the taught word', () => {
    const q = build('reverse')!;
    expect(q.prompt).toBe('موز');
    expect(q.options[q.correctLane]).toBe('banana');
    expect(q.optionPrompts[q.correctLane]).toBe('موز');
  });

  it('reverse never offers the same spelling twice', () => {
    const twin = { ...item('banana-2', 'چیز دیگر', 'noun', ['fruit']), target: { text: 'banana', pos: 'noun' } };
    for (let seed = 0; seed < 20; seed++) {
      const q = build('reverse', context('strong', {}, '', seed), banana, [...ITEMS, twin])!;
      expect(q.options.filter((o) => o === 'banana')).toHaveLength(1);
    }
  });

  it('listen hides the word and needs a voice and a clear sound', () => {
    const q = build('listen')!;
    expect(q).toMatchObject({ prompt: 'LISTEN', solution: 'banana', isSpoken: true });
    expect(q.options[q.correctLane]).toBe('موز');
    expect(build('listen', context('strong', { canListen: () => false }))).toBeNull();
    expect(build('listen', context('strong', { soundAlike: new Set(['banana']) }))).toBeNull();
  });

  it('spelling hides one letter that the right option puts back', () => {
    for (let seed = 0; seed < 30; seed++) {
      const q = build('spelling', context('strong', {}, '', seed))!;
      expect(q.prompt.startsWith('b ')).toBe(true);
      expect(q.prompt.replaceAll(' ', '').replace('_', q.options[q.correctLane]!)).toBe('banana');
      expect(new Set(q.options).size).toBe(RULES.laneCount);
      expect(q).toMatchObject({ caption: 'موز', solution: 'banana' });
    }
  });

  it('spelling skips short words, phrases and words with two spellings', () => {
    expect(build('spelling', undefined, item('cat', 'گربه'))).toBeNull();
    expect(build('spelling', undefined, item('post office', 'پست'))).toBeNull();
    expect(build('spelling', context('strong', { twoSpellings: new Set(['banana']) }))).toBeNull();
  });
});
