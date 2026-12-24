import { describe, expect, it } from 'vitest';
import { classicMode } from '../../src/core/modes/classic';
import { gameModes, getGameMode } from '../../src/core/modes';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, RULES } from '../helpers';

const ctx = (seed = 1, items = ITEMS) => ({ items, nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(seed) });

describe('classic mode', () => {
  it('is registered', () => {
    expect(getGameMode('classic')).toBe(classicMode);
    expect(gameModes.has('nope')).toBe(false);
  });

  it('builds a question with the answer in the correct lane', () => {
    for (let seed = 0; seed < 30; seed++) {
      const q = classicMode.nextQuestion(ctx(seed), []);
      expect(q).not.toBeNull();
      const item = ITEMS.find((i) => i.id === q!.itemId)!;
      expect(q!.prompt).toBe(item.target.text);
      expect(q!.options).toHaveLength(3);
      expect(q!.options[q!.correctLane]).toBe(item.translations['fa']);
      expect(new Set(q!.options).size).toBe(3);
      q!.optionPrompts.forEach((prompt, lane) => {
        expect(ITEMS.find((i) => i.target.text === prompt)!.translations['fa']).toBe(q!.options[lane]);
      });
    }
  });

  it('avoids recently asked items', () => {
    const recent = ITEMS.slice(0, 6).map((i) => i.id);
    const q = classicMode.nextQuestion({ ...ctx(), rules: { ...RULES, noRepeatWindow: 6 } }, recent);
    expect(q!.itemId).toBe(ITEMS[6]!.id);
  });

  it('returns null when there are fewer items than lanes', () => {
    expect(classicMode.nextQuestion(ctx(1, ITEMS.slice(0, 2)), [])).toBeNull();
  });

  it('speeds up but never below the minimum', () => {
    expect(classicMode.fallDurationMs(0, RULES)).toBe(1000);
    expect(classicMode.fallDurationMs(3, RULES)).toBe(700);
    expect(classicMode.fallDurationMs(100, RULES)).toBe(400);
  });

  it('adds a streak bonus', () => {
    expect(classicMode.pointsForCorrect(1, RULES)).toBe(10);
    expect(classicMode.pointsForCorrect(3, RULES)).toBe(14);
  });
});
