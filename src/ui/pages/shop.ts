import { DECORATIONS, type Decoration } from '../../config/farm';
import type { FarmView } from '../../services';
import { button, el } from '../dom';
import { coinsLabel } from '../farmPanel';
import { thingArt } from '../thingArt';
import type { MenuPage, PageContext } from './MenuPage';

const ID = 'shop';

function shopItem(ctx: PageContext, farm: FarmView, item: Decoration): HTMLElement {
  const { text } = ctx;
  const row = el('li');
  const isOwned = farm.owned.includes(item.id);
  const isLocked = farm.level < item.level;
  const state = isOwned ? text.t('shop.owned')
    : isLocked ? text.t('shop.locked', { level: item.level })
      : text.t('shop.price', { price: item.price });
  const node = button('', 'step', () => {
    if (ctx.buy(item)) ctx.openPage(ID);
  });
  node.disabled = isOwned || isLocked || farm.coins < item.price;
  if (isOwned) node.classList.add('owned');
  node.append(thingArt(item.id, item.icon), el('strong', text.t(`decoration.${item.id}`)), el('span', state));
  row.append(node);
  return row;
}

export const shopPage: MenuPage = {
  id: ID,
  titleKey: 'shop.title',

  render(ctx) {
    const farm = ctx.farm();
    const list = el('ul', '', 'shop');
    list.append(...DECORATIONS.map((item) => shopItem(ctx, farm, item)));
    return [coinsLabel(ctx.text, farm.coins), el('p', ctx.text.t('shop.hint'), 'muted small'), list];
  },
};
