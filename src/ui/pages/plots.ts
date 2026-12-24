import { el } from '../dom';
import { coinsLabel } from '../farmPanel';
import { plotPanel } from '../plotPanel';
import type { MenuPage } from './MenuPage';

const ID = 'plots';

export const plotsPage: MenuPage = {
  id: ID,
  titleKey: 'plot.title',

  render(ctx) {
    const words = ctx.words();
    const farm = ctx.farm();
    // Open plots first; the config order stays otherwise.
    const plots = [...farm.plots].sort((a, b) => Number(b.isOpen) - Number(a.isOpen));
    return [
      coinsLabel(ctx.text, farm.coins),
      ...plots.map((plot) => plotPanel(ctx, plot, words.filter((word) => word.plots.includes(plot.id)), () => {
        if (ctx.buyPlot(plot.id)) ctx.openPage(ID);
      })),
      el('p', ctx.text.t('garden.hint'), 'muted small'),
    ];
  },
};
