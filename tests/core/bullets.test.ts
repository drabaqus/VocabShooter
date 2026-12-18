import { describe, expect, it } from 'vitest';
import { advanceBullets } from '../../src/core/bullets';

describe('advanceBullets', () => {
  it('moves bullets up and reports those past the hit line', () => {
    const step = advanceBullets(
      [
        { id: 1, lane: 0, y: 1.0 },
        { id: 2, lane: 1, y: 0.5 },
      ],
      0.2,
      0.4,
    );
    expect(step.flying).toEqual([{ id: 1, lane: 0, y: 0.8 }]);
    expect(step.hits).toEqual([{ id: 2, lane: 1, y: 0.5 }]);
  });

  it('counts a bullet exactly on the line as a hit', () => {
    expect(advanceBullets([{ id: 1, lane: 0, y: 0.6 }], 0.1, 0.5).hits).toHaveLength(1);
  });

  it('handles no bullets', () => {
    expect(advanceBullets([], 1, 0)).toEqual({ flying: [], hits: [] });
  });
});
