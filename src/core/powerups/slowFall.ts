import type { PowerUp } from './PowerUp';

const SLOWER = 1.8;

export const slowFall: PowerUp = {
  id: 'freeze',
  icon: '❄️',
  modifyRules: (rules) => ({ ...rules, baseFallMs: rules.baseFallMs * SLOWER, minFallMs: rules.minFallMs * SLOWER }),
};
