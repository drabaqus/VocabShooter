import { describe, expect, it } from 'vitest';
import { detectDirection } from '../../src/core/text';

describe('detectDirection', () => {
  it.each([
    ['apple', 'ltr'],
    ['سیب', 'rtl'],
    ['تفاحة', 'rtl'],
    ['omena', 'ltr'],
    ['123 سیب', 'rtl'],
    ['', 'ltr'],
  ])('%s → %s', (text, dir) => {
    expect(detectDirection(text)).toBe(dir);
  });
});
