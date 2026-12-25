import { HERO_ICONS } from '../../config/icons';
import { FARM_RULES } from '../../config/farm';
import { HELPER_IDS } from '../../config/upgrades';
import { button, el, heroButton } from '../dom';
import { farmPanel, ordersPanel } from '../farmPanel';
import { farmScene } from '../farmScene';
import type { MenuPage, PageContext } from './MenuPage';

const HOURS_PER_DAY = 24;

const thirstyCount = (ctx: PageContext): number => ctx.words().filter(({ plant }) => plant.thirsty).length;

export const gardenPage: MenuPage = {
  id: 'garden',
  titleKey: 'garden.title',

  render(ctx) {
    const { text } = ctx;
    const thirsty = thirstyCount(ctx);
    const farm = ctx.farm();
    const helpers = HELPER_IDS.filter((id) => ctx.workshop().helpers.some((helper) => helper.id === id && helper.level > 0));
    const care = ctx.words().length === 0 ? text.t('garden.empty')
      : thirsty === 0 ? text.t('garden.allFresh') : text.t('garden.thirstyCount', { count: thirsty });
    return [farmPanel(text, farm, farmScene(ctx, farm, ctx.words(), { sayWord: ctx.say, nameOf: ctx.thingName, helpers })), el('p', care, 'small'), ordersPanel(text, farm, FARM_RULES.coinsForOrder)];
  },

  /** Always there, so nobody wonders where it went; it says when the plants are thirsty next. */
  action: (ctx) => {
    const { text } = ctx;
    if (ctx.words().length === 0) return null;
    if (thirstyCount(ctx) > 0) return heroButton(text.t('garden.water'), HERO_ICONS.water, () => ctx.waterGarden());
    const hours = ctx.hoursToWater();
    const days = Math.round(hours / HOURS_PER_DAY);
    const node = button(days > 1 ? text.t('garden.waterDays', { days }) : text.t('garden.waterHours', { hours }), 'secondary', () => undefined);
    node.disabled = true;
    return node;
  },
};
