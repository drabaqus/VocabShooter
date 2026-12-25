import { FARM_RULES } from '../../config/farm';
import { button, el } from '../dom';
import { farmPanel, ordersPanel } from '../farmPanel';
import { farmScene } from '../farmScene';
import type { MenuPage, PageContext } from './MenuPage';

const thirstyCount = (ctx: PageContext): number => ctx.words().filter(({ plant }) => plant.thirsty).length;

export const gardenPage: MenuPage = {
  id: 'garden',
  titleKey: 'garden.title',

  render(ctx) {
    const { text } = ctx;
    const thirsty = thirstyCount(ctx);
    const farm = ctx.farm();
    const care = ctx.words().length === 0 ? text.t('garden.empty')
      : thirsty === 0 ? text.t('garden.allFresh') : text.t('garden.thirstyCount', { count: thirsty });
    return [farmPanel(text, farm, farmScene(ctx, farm, ctx.words(), ctx.say)), el('p', care, 'small'), ordersPanel(text, farm, FARM_RULES.coinsForOrder)];
  },

  action: (ctx) => (thirstyCount(ctx) === 0 ? null : button(ctx.text.t('garden.water'), 'primary', () => ctx.waterGarden())),
};
