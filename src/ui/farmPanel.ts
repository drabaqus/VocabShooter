import { BADGES } from '../config/farm';
import { isOrderDone } from '../core/farm';
import type { UiText } from '../core/text';
import type { FarmView } from '../services';
import { bar, el } from './dom';
import { medalArt } from './thingArt';

export function coinsLabel(text: UiText, coins: number): HTMLElement {
  return el('p', text.t('farm.coins', { coins }), 'coins');
}

/** The farm at a glance: the place itself, its level and the coins. */
export function farmPanel(text: UiText, farm: FarmView, scene: HTMLElement): HTMLElement {
  const panel = el('section', '', 'panel');
  const { level, mostFlowers, nextLevelAt } = farm;
  panel.append(scene);
  if (farm.owned.length === 0) panel.append(el('p', text.t('farm.emptyScene'), 'small'));
  panel.append(el('h3', text.t('farm.level', { level, name: text.t(`farm.level.${level}`) })));
  if (nextLevelAt !== null) {
    panel.append(el('p', text.t('farm.next', { left: nextLevelAt - mostFlowers })), bar([['goal', mostFlowers]], nextLevelAt));
  }
  panel.append(coinsLabel(text, farm.coins));
  return panel;
}

/** Badges earned in the round that just ended. */
export function earnedBadges(text: UiText, ids: readonly string[]): HTMLElement[] {
  return BADGES.filter((badge) => ids.includes(badge.id))
    .map(({ id, icon }) => {
      const row = el('p', '', 'new-badge');
      row.append(medalArt(id, icon), text.t('gameOver.badge', { badge: text.t(`badge.${id}`) }));
      return row;
    });
}

export function ordersPanel(text: UiText, farm: FarmView, reward: number): HTMLElement {
  const panel = el('section', '', 'panel');
  panel.append(el('h3', text.t('orders.title')));
  for (const order of farm.orders) {
    const { id, target, done } = order;
    const label = text.t(`orders.${id}`, { target });
    panel.append(
      el('p', isOrderDone(order) ? text.t('orders.done', { label }) : text.t('orders.open', { label, done, target })),
      bar([['goal', done]], target),
    );
  }
  panel.append(el('p', text.t('orders.reward', { coins: reward }), 'muted small'));
  return panel;
}
