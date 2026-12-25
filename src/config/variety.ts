import type { VarietyRules } from '../core/variety';

/** What makes rounds differ from each other. `canListen` depends on the device, so main.ts adds it. */
export const VARIETY: Omit<VarietyRules, 'canListen'> = {
  streakForPower: 3,
  powerUpIds: ['triple', 'freeze', 'bomb'],
  goldenFactor: 3,
  goldenWithin: 10,
  bossId: 'forget',
  bossHealth: 3,
  bossFromStart: false,
  bossShield: 0,
  fade: null,
  bossPoints: 50,
  minWordsForBoss: 8,
  plants: 0,
  // The player's cannon and helpers change these, see upgrades.ts.
  guards: 0,
  hints: 0,
  startCharge: 0,
  strongHits: 0,
  swapShare: 0.35,
  swapStarts: [0.18, 0.42],
  swapLength: 0.12,
  swapWarning: 0.09,
  firstSwapQuestion: 2,
  // s, c and z are never offered against each other: practice/practise, realise/realize.
  letterGroups: ['aeiou', 'bdpqgt', 'mnlrhvw', 'kfjx'],
  twoSpellings: new Set(['grey', 'practise', 'café', 'résumé', 'emphasize', 'install', 'rumor', 'mobilize', 'coordinate', 'skeptical', 'scrutinize', 'ostracize', 'jail', 'fulfill', 'license', 'offense', 'enroll', 'specialize']),
  soundAlike: new Set(['sea', 'see', 'meet', 'meat', 'son', 'sun', 'board', 'bored', 'read', 'red', 'patient', 'patience', 'sensor', 'bail', 'seize', 'flee', 'weave', 'heed', 'hoard', 'pray', 'bite', 'roll', 'pour', 'freeze', 'bury', 'weigh', 'pale', 'loan', 'fare', 'principle', 'mayor', 'wrap', 'stare', 'owe', 'phase', 'lane', 'shore', 'council', 'heal', 'draft', 'peer', 'cite', 'sum', 'oral']),
  listenPrompt: '🔊',
};
