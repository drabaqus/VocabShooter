import { describe, expect, it } from 'vitest';
import { VARIETY } from '../../src/config/variety';
import { getPowerUp, pickPower, powerUps, removedOptions } from '../../src/core/powerups';
import { createSeededRng } from '../../src/core/rng';
import { RULES } from '../helpers';

const rng = createSeededRng(3);

describe('power-ups', () => {
  it('are registered under their id, and lookups are safe', () => {
    for (const id of VARIETY.powerUpIds) expect(getPowerUp(id)?.id).toBe(id);
    expect(powerUps.size).toBe(VARIETY.powerUpIds.length);
    expect(getPowerUp('nothing')).toBeUndefined();
  });

  it('change the rules as promised', () => {
    expect(getPowerUp('triple')?.modifyRules(RULES).bulletsPerShot).toBe(3);
    expect(getPowerUp('freeze')?.modifyRules(RULES).baseFallMs).toBeGreaterThan(RULES.baseFallMs);
  });

  it('do not come twice in a row when there is a choice', () => {
    for (let i = 0; i < 30; i++) expect(pickPower(['triple', 'freeze'], 'triple', rng)?.id).toBe('freeze');
    expect(pickPower(['triple'], 'triple', rng)?.id).toBe('triple');
    expect(pickPower([], undefined, rng)).toBeNull();
  });

  it('never take the right option away, nor the last wrong one', () => {
    const bomb = getPowerUp('bomb') ?? null;
    for (let i = 0; i < 30; i++) {
      const removed = removedOptions(bomb, 1, 3, rng);
      expect(removed).toHaveLength(1);
      expect(removed).not.toContain(1);
    }
    expect(removedOptions(bomb, 0, 2, rng)).toEqual([]);
    expect(removedOptions(null, 0, 3, rng)).toEqual([]);
  });
});
