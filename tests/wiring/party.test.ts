import { describe, expect, it } from 'vitest';
import { PARTIES } from '../../src/config/party';
import { SOUNDS } from '../../src/config/sounds';
import { partyFor } from '../../src/wiring/party';

const end = { boss: null, isStepPassed: false, isNewBest: false, correct: 8, answered: 10 };

describe('partyFor', () => {
  it('celebrates the greatest thing that happened', () => {
    expect(partyFor({ ...end, boss: 'defeated', isStepPassed: true, isNewBest: true })).toBe('boss');
    expect(partyFor({ ...end, isStepPassed: true, isNewBest: true })).toBe('step');
    expect(partyFor({ ...end, isNewBest: true })).toBe('best');
  });

  it('stays quiet when there is nothing to celebrate', () => {
    expect(partyFor(end)).toBeNull();
    expect(partyFor({ ...end, boss: 'escaped' })).toBeNull();
    expect(partyFor({ ...end, isNewBest: true, correct: 2 })).toBeNull();
    expect(partyFor({ ...end, isNewBest: true, correct: 0, answered: 0 })).toBeNull();
  });
});

it('the music ends while the celebration is still shown', () => {
  for (const { sound, ms } of Object.values(PARTIES)) {
    expect(Math.max(...SOUNDS[sound].notes.map(({ start, length }) => start + length)) * 1000).toBeLessThanOrEqual(ms + 500);
  }
});
