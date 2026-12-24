import { BADGES, FARM_RULES } from '../../config/farm';
import { bar, el } from '../dom';
import { farmArt } from '../farmPanel';
import type { MenuPage } from './MenuPage';

export const badgesPage: MenuPage = {
  id: 'badges',
  icon: '🏅',
  titleKey: 'badges.title',

  render({ text, farm }) {
    const { badges: earned, stats } = farm();
    const list = el('ul', '', 'badges');
    for (const { id, icon, stat, target } of BADGES) {
      const isEarned = earned.includes(id);
      const item = el('li', '', isEarned ? 'badge earned' : 'badge');
      item.append(farmArt('medal', id, icon), el('strong', text.t(`badge.${id}`)), el('span', text.t(`badges.${stat}`, { target }), 'small'));
      const done = Math.min(stats[stat], target);
      item.append(...(isEarned ? [el('span', text.t('badges.earned'), 'small')] : [el('span', text.t('badges.progress', { done, target }), 'small'), bar([['goal', done]], target)]));
      list.append(item);
    }
    return [
      el('p', text.t('badges.count', { done: earned.length, total: BADGES.length })),
      list,
      el('p', text.t('badges.reward', { coins: FARM_RULES.coinsForBadge }), 'muted small'),
    ];
  },
};
