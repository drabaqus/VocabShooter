import { BADGES } from '../config/farm';
import { isOrderDone } from '../core/farm';
import type { UiText } from '../core/text';
import type { FarmView } from '../services';
import { bar, el } from './dom';

// Fixed atlas order, independent of price, level and the display order in config.
const DECOR = ['mushroom', 'butterfly', 'chicken', 'bee', 'rabbit', 'tree', 'sheep',
  'fountain', 'horse', 'house', 'tractor', 'boat', 'wheel', 'castle'];
const MEDALS = ['first-sprout', 'first-order', 'ten-words', 'first-water', 'streak-3',
  'first-flower', 'streak-7', 'fifty-words', 'landowner', 'ten-flowers', 'waterer',
  'streak-30', 'helper', 'two-hundred-words', 'hundred-flowers', 'all-plots'];
const EXTRAS = ['streak-100', 'five-hundred-words', 'lock', 'everyday', 'work', 'travel', 'migration', 'study'];

const things = import.meta.glob<string>('./paper/farm/*.webp', { query: '?url', import: 'default', eager: true });

/** The paper picture of an animal or a thing; null while it has none. */
export function thingArt(id: string): HTMLElement | null {
  const file = things[`./paper/farm/${id}.webp`];
  if (file === undefined) return null;
  const node = el('span', '', 'decoration thing');
  node.setAttribute('aria-hidden', 'true');
  node.style.backgroundImage = `url("${file}")`;
  return node;
}

export function farmArt(kind: 'decor' | 'medal' | 'plot', id: string, icon: string): HTMLElement {
  const thing = kind === 'decor' ? thingArt(id) : null;
  if (thing !== null) return thing;
  const extra = EXTRAS.indexOf(id);
  const usesExtra = kind === 'plot' ? extra >= 3 : kind === 'medal' && (extra === 0 || extra === 1);
  const index = usesExtra ? extra : kind === 'decor' ? DECOR.indexOf(id) : kind === 'medal' ? MEDALS.indexOf(id) : -1;
  const node = el('span', '', 'decoration');
  node.setAttribute('aria-hidden', 'true');
  if (index < 0) {
    node.textContent = icon;
    return node;
  }
  const columns = usesExtra ? 3 : 4;
  node.classList.add('clay', usesExtra ? 'extras' : kind);
  node.style.backgroundPosition = `${(index % columns) * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100 / (columns - 1)}%`;
  if (kind === 'medal') {
    const rim = el('span', '', 'medallion');
    rim.append(node);
    return rim;
  }
  return node;
}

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
      row.append(farmArt('medal', id, icon), text.t('gameOver.badge', { badge: text.t(`badge.${id}`) }));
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
