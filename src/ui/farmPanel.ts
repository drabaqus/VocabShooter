import { BADGES, DECORATIONS } from '../config/farm';
import { isOrderDone } from '../core/farm';
import type { UiText } from '../core/text';
import type { FarmView } from '../services';
import { bar, el } from './dom';

export function coinsLabel(text: UiText, coins: number): HTMLElement {
  return el('p', text.t('farm.coins', { coins }), 'coins');
}

/** The farm at a glance: its level and everything bought for it. */
export function farmScene(text: UiText, farm: FarmView): HTMLElement {
  const panel = el('section', '', 'panel');
  const scene = el('div', '', 'farm-scene');
  for (const { id, icon } of DECORATIONS.filter((item) => farm.owned.includes(item.id))) {
    const node = el('span', icon, 'decoration');
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', text.t(`decoration.${id}`));
    scene.append(node);
  }
  if (scene.childElementCount === 0) scene.append(el('p', text.t('farm.emptyScene'), 'small'));
  const { level, mostFlowers, nextLevelAt } = farm;
  panel.append(scene, el('h3', text.t('farm.level', { level, name: text.t(`farm.level.${level}`) })));
  if (nextLevelAt !== null) {
    panel.append(el('p', text.t('farm.next', { left: nextLevelAt - mostFlowers })), bar([['goal', mostFlowers]], nextLevelAt));
  }
  panel.append(coinsLabel(text, farm.coins));
  return panel;
}

/** Badges earned in the round that just ended. */
export function earnedBadges(text: UiText, ids: readonly string[]): HTMLElement[] {
  return BADGES.filter((badge) => ids.includes(badge.id))
    .map(({ id, icon }) => el('p', text.t('gameOver.badge', { badge: `${icon} ${text.t(`badge.${id}`)}` }), 'new-badge'));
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
