import type { PowerUp } from './PowerUp';

export const tripleShot: PowerUp = {
  id: 'triple',
  icon: '🔱',
  modifyRules: (rules) => ({ ...rules, bulletsPerShot: 3 }),
};
