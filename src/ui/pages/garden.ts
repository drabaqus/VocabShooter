import { FARM_RULES } from '../../config/farm';
import { PLANT_STAGES } from '../../core/learning/garden';
import { button, el } from '../dom';
import { farmScene, ordersPanel } from '../farmPanel';
import { plantArt } from '../plants';
import type { MenuPage, PageContext, WordInfo } from './MenuPage';
import { shopPage } from './shop';

/** Tapping a plant turns its label over: word, meaning, word. */
function plantTile(ctx: PageContext, { id, prompt, answer, plant }: WordInfo): HTMLElement {
  const item = el('li');
  const label = el('bdi', prompt);
  let showsAnswer = false;
  const tile = button('', 'plant', () => {
    showsAnswer = !showsAnswer;
    label.textContent = showsAnswer ? answer : prompt;
  });
  const state = [`garden.${plant.stage}`, ...(plant.thirsty ? ['garden.thirsty'] : [])].map((key) => ctx.text.t(key));
  tile.append(plantArt(id, plant), label, el('span', state.join(' · '), 'for-screen-readers'));
  item.append(tile);
  return item;
}

/** Thirsty plants first, because they need the player; then the most grown ones. */
function byNeed(a: WordInfo, b: WordInfo): number {
  return Number(b.plant.thirsty) - Number(a.plant.thirsty)
    || PLANT_STAGES.indexOf(b.plant.stage) - PLANT_STAGES.indexOf(a.plant.stage);
}

export const gardenPage: MenuPage = {
  id: 'garden',
  icon: '🌷',
  titleKey: 'garden.title',

  render(ctx) {
    const { text } = ctx;
    const words = [...ctx.words()].sort(byNeed);
    if (words.length === 0) return [el('p', text.t('garden.empty'))];
    const flowers = words.filter(({ plant }) => plant.stage === 'flower').length;
    const thirsty = words.filter(({ plant }) => plant.thirsty).length;
    const list = el('ul', '', 'garden');
    list.append(...words.map((word) => plantTile(ctx, word)));
    const farm = ctx.farm();
    return [
      farmScene(text, farm),
      el('p', text.t('garden.count', { plants: words.length, flowers })),
      ...(thirsty > 0
        ? [el('p', text.t('garden.thirstyCount', { count: thirsty })), button(text.t('garden.water'), 'primary', () => ctx.waterGarden())]
        : [el('p', text.t('garden.allFresh'))]),
      ordersPanel(text, farm, FARM_RULES.coinsForOrder),
      button(text.t('shop.title'), 'secondary', () => ctx.openPage(shopPage.id)),
      list,
      el('p', text.t('garden.hint'), 'muted small'),
    ];
  },
};
