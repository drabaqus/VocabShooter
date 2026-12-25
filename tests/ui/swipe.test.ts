import { describe, expect, it } from 'vitest';
import { swipeStep } from '../../src/ui/swipe';

describe('swipeStep', () => {
  it('follows the direction of the language', () => {
    expect([swipeStep(90, 5, 'rtl'), swipeStep(-90, 5, 'rtl')]).toEqual([1, -1]);
    expect([swipeStep(90, 5, 'ltr'), swipeStep(-90, 5, 'ltr')]).toEqual([-1, 1]);
  });

  it('ignores taps and slanted moves', () => {
    expect(swipeStep(20, 0, 'rtl')).toBeNull();
    expect(swipeStep(90, 80, 'rtl')).toBeNull();
  });
});
