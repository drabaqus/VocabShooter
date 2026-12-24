import { FARM_RULES } from '../../config/farm';
import { button, el } from '../dom';
import { farmScene, ordersPanel } from '../farmPanel';
import { plotPanel } from '../plotPanel';
import type { MenuPage } from './MenuPage';
import { shopPage } from './shop';

const ID = 'garden';

export const gardenPage: MenuPage = {
  id: ID,
  icon: '🌷',
  titleKey: 'garden.title',

  render(ctx) {
    const { text } = ctx;
    const words = ctx.words();
    const thirsty = words.filter(({ plant }) => plant.thirsty).length;
    const farm = ctx.farm();
    const care = words.length === 0 ? [el('p', text.t('garden.empty'))]
      : thirsty === 0 ? [el('p', text.t('garden.allFresh'))]
        : [el('p', text.t('garden.thirstyCount', { count: thirsty })), button(text.t('garden.water'), 'primary', () => ctx.waterGarden())];
    // Open plots first; the config order stays otherwise.
    const plots = [...farm.plots].sort((a, b) => Number(b.isOpen) - Number(a.isOpen));
    return [
      farmScene(text, farm),
      ...care,
      ordersPanel(text, farm, FARM_RULES.coinsForOrder),
      button(text.t('shop.title'), 'secondary', () => ctx.openPage(shopPage.id)),
      el('h3', text.t('plot.title')),
      ...plots.map((plot) => plotPanel(ctx, plot, words.filter((word) => word.plots.includes(plot.id)), () => {
        if (ctx.buyPlot(plot.id)) ctx.openPage(ID);
      })),
      el('p', text.t('garden.hint'), 'muted small'),
    ];
  },
};
