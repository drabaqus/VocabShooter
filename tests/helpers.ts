import type { GameRules, WordItem } from '../src/core/types';

export const RULES: GameRules = {
  laneCount: 3,
  startLives: 3,
  baseFallMs: 1000,
  minFallMs: 400,
  fallSpeedupMs: 100,
  pointsPerCorrect: 10,
  streakBonus: 2,
  feedbackMs: 200,
  maxTickMs: 100,
  noRepeatWindow: 2,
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
