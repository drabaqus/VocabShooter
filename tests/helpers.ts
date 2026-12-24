import type { GameRules, WordItem } from '../src/core/types';

export const RULES: GameRules = {
  laneCount: 3,
  wordsPerRound: 3,
  baseFallMs: 1000,
  minFallMs: 400,
  fallSpeedupMs: 100,
  pointsPerCorrect: 10,
  streakBonus: 2,
  feedbackMs: 200,
  mistakeFeedbackMs: 400,
  maxTickMs: 100,
  noRepeatWindow: 2,
  maxAsksPerWord: 2,
  fireIntervalMs: 100,
  firstShotDelayMs: 0,
  triggerDelayMs: 0,
  hitsToSelect: { new: 3, mistake: 3, learning: 2, strong: 1 },
  cannonPosition: 1.2,
  bulletSpeed: 10,
  targetHalfHeight: 0.05,
  targetHalfWidth: 0.4,
  bulletExitY: -0.2,
  cannonSpeed: 100,
};

export function item(id: string, fa: string, pos = 'noun', hints: string[] = []): WordItem {
  return { id, target: { text: id, pos }, translations: { fa }, distractorHints: hints };
}

export const ITEMS: WordItem[] = [
  item('apple', 'سیب', 'noun', ['fruit']),
  item('banana', 'موز', 'noun', ['fruit']),
  item('orange', 'پرتقال', 'noun', ['fruit']),
  item('cat', 'گربه', 'noun', ['animal']),
  item('dog', 'سگ', 'noun', ['animal']),
  item('run', 'دویدن', 'verb'),
  item('eat', 'خوردن', 'verb'),
];
