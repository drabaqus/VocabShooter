import type { GameRules, WordItem } from '../src/core/types';
import type { VarietyRules } from '../src/core/variety';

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
  newWordShare: 0,
  fireIntervalMs: 100,
  bulletsPerShot: 1,
  bulletSpread: 0.1,
  firstShotDelayMs: 0,
  triggerDelayMs: 0,
  tapIntervalMs: 60,
  waitingTaps: 2,
  firstTapDelayMs: 0,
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

/** Every twist switched off or predictable; tests turn on what they check. */
export const PLAIN_VARIETY: VarietyRules = {
  streakForPower: 99,
  powerUpIds: ['triple'],
  goldenFactor: 1,
  goldenWithin: 99,
  bossId: 'forget',
  bossHealth: 2,
  bossFromStart: false,
  bossShield: 0,
  fade: null,
  bossPoints: 50,
  minWordsForBoss: 99,
  plants: 0,
  guards: 0,
  hints: 0,
  startCharge: 0,
  strongHits: 0,
  swapShare: 0,
  swapStarts: [0.2],
  swapLength: 0.2,
  swapWarning: 0.1,
  firstSwapQuestion: 0,
  letterGroups: ['aeiou', 'bdpqgt', 'mnlr'],
  twoSpellings: new Set(),
  soundAlike: new Set(),
  listenPrompt: 'LISTEN',
  canListen: () => true,
};
