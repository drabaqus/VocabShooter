import { describe, expect, it } from 'vitest';
import { GUIDES } from '../../src/config/guides';
import { LANDS } from '../../src/config/path';
import { guideOf } from '../../src/wiring/guides';
import { landViews } from '../../src/wiring/path';
import fa from '../../content/locales/fa.json';

describe('landViews', () => {
  it('starts with the first land and shows what is ahead', () => {
    expect(landViews(0).map(({ landNumber, state, current }) => [landNumber, state, current])).toEqual([[1, 'current', 0], [2, 'ahead', 0], [3, 'ahead', 0]]);
  });

  it('keeps the step in the current land and only the latest lands behind', () => {
    const perLap = LANDS.reduce((sum, { steps }) => sum + steps.length, 0);
    const views = landViews(perLap * 2 + 2);
    expect(views.map(({ landNumber, state }) => [landNumber, state])).toEqual([[4, 'done'], [5, 'done'], [6, 'done'], [7, 'current'], [8, 'ahead'], [9, 'ahead']]);
    expect(views[3]).toMatchObject({ landId: LANDS[0].id, current: 2 });
  });
});

describe('guides', () => {
  it('belong to every round but the level test', () => {
    expect(guideOf({ type: 'placement' })).toBeNull();
    expect(guideOf({ type: 'game', id: 'battle' })).toBe('boss');
    expect(guideOf({ type: 'step', done: 2 })).toBe('defence');
  });

  it('have a text for every line', () => {
    for (const [id, { icons }] of Object.entries(GUIDES)) icons.forEach((_, i) => expect(fa).toHaveProperty(['strings', `guide.${id}.${i + 1}`]));
  });
});
