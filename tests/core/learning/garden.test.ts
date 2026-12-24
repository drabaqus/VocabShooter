import { describe, expect, it } from 'vitest';
import { plantOf } from '../../../src/core/learning/garden';
import { DAY_MS, reviewWord, type WordRecord } from '../../../src/core/learning/memory';
import { LEARNING } from '../../learningRules';

describe('word garden', () => {
  it('grows from sprout to flower with reviews on time', () => {
    let record: WordRecord | undefined;
    let now = 0;
    const stages = Array.from({ length: 3 }, () => {
      record = reviewWord(record, true, now, LEARNING);
      const { stage, thirsty } = plantOf(record, now, LEARNING);
      expect(thirsty).toBe(false);
      now = record.dueAt;
      expect(plantOf(record, now, LEARNING)).toEqual({ stage, thirsty: true });
      return stage;
    });
    expect(stages).toEqual(['sprout', 'bud', 'flower']);
  });

  it('never shows a forgotten word as a flower, however strong it was', () => {
    const strong: WordRecord = { firstSeen: 0, lastSeen: 0, dueAt: 300 * DAY_MS, stabilityDays: 300, lapses: 0, correct: 9, lastCorrect: true };
    expect(plantOf(reviewWord(strong, false, DAY_MS, LEARNING), DAY_MS, LEARNING).stage).toBe('bud');
  });
});
