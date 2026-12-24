import type { PowerUp } from './PowerUp';

export const fewerOptions: PowerUp = {
  id: 'bomb',
  icon: '💣',
  removesOptions: 1,
  modifyRules: (rules) => rules,
};
