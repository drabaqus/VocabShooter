import { describe, expect, it } from 'vitest';
import { createPlacementMode, placedLevel } from '../../src/core/modes';
import { createSeededRng } from '../../src/core/rng';
import { ITEMS, item, RULES } from '../helpers';

describe('placement test', () => {
  it('asks different words of each level in order, then stops', () => {
    const harder = ['a', 'b', 'c'].map((id) => item(id, `fa-${id}`));
    const mode = createPlacementMode([ITEMS, harder], 3);
    const ctx = { items: [...ITEMS, ...harder], nativeLanguage: 'fa', rules: RULES, rng: createSeededRng(4) };
    const asked = Array.from({ length: 6 }, () => mode.nextQuestion(ctx, [])!.itemId);
    expect(new Set(asked).size).toBe(6);
    expect(asked.slice(0, 3).every((id) => ITEMS.some((i) => i.id === id))).toBe(true);
    expect(asked.slice(3).sort()).toEqual(['a', 'b', 'c']);
    expect(mode.nextQuestion(ctx, [])).toBeNull();
  });

  it('places the player at the first level that is not known yet', () => {
    const yes = [true, true, true, true, false];
    const no = [true, true, true, false, false];
    expect(placedLevel([...no, ...yes], 5, 2, 0.8)).toBe(0);
    expect(placedLevel([...yes, ...no], 5, 2, 0.8)).toBe(1);
    expect(placedLevel([...yes, ...yes], 5, 2, 0.8)).toBe(1);
    expect(placedLevel([], 5, 2, 0.8)).toBe(0);
  });
});
