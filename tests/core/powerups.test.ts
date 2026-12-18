import { describe, expect, it } from 'vitest';
import { getPowerUp, powerUps } from '../../src/core/powerups';

describe('power-up registry', () => {
  it('is empty in the MVP and lookups are safe', () => {
    expect(powerUps.size).toBe(0);
    expect(getPowerUp('slow-motion')).toBeUndefined();
  });
});
