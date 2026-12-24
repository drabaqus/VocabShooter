import { GOALS } from '../config/goals';
import { PLANT_STAGES } from '../core/learning/garden';
import type { PlotView } from '../services';
import { bar, button, el } from './dom';
import { farmArt } from './farmPanel';
import type { PageContext, WordInfo } from './pages/MenuPage';
import { plantArt } from './plants';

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

/** What an open plot shows once the player unfolds it. */
function plotContent(ctx: PageContext, plot: PlotView, words: readonly WordInfo[]): HTMLElement[] {
  const { text } = ctx;
  const list = el('ul', '', 'garden');
  list.append(...[...words].sort(byNeed).map((word) => plantTile(ctx, word)));
  const next = plot.nextLevelAt === null ? [] : [
    el('p', text.t('farm.next', { left: plot.nextLevelAt - plot.mostFlowers })),
    bar([['goal', plot.mostFlowers]], plot.nextLevelAt),
  ];
  return [
    ...next,
    button(text.t('plot.play'), 'primary', () => ctx.playPlot(plot.id)),
    ...(words.length === 0 ? [el('p', text.t('plot.empty'))] : [list]),
  ];
}

export function plotPanel(ctx: PageContext, plot: PlotView, words: readonly WordInfo[], buy: () => void): HTMLElement {
  const { text } = ctx;
  const icon = GOALS.find((goal) => goal.id === plot.id)?.icon ?? '🌱';
  const name = el('strong', text.t(`goal.${plot.id}`));
  name.prepend(farmArt('plot', plot.id, icon));
  if (!plot.isOpen) {
    const locked = el('section', '', 'plot locked');
    const { coins, plotPrice: price } = ctx.farm();
    const open = button(text.t('plot.buy', { price }), 'step', buy);
    open.disabled = coins < price;
    locked.append(name, open);
    return locked;
  }
  const details = document.createElement('details');
  details.className = 'plot';
  const summary = el('summary');
  const flowers = words.filter(({ plant }) => plant.stage === 'flower').length;
  const thirsty = words.filter(({ plant }) => plant.thirsty).length;
  summary.append(
    name,
    el('span', text.t('plot.level', { level: plot.level }), 'plot-level'),
    el('span', text.t('garden.count', { plants: words.length, flowers }), 'small'),
    ...(thirsty > 0 ? [el('span', text.t('plot.thirsty', { count: thirsty }), 'small')] : []),
  );
  details.append(summary);
  // Hundreds of plants are only drawn when the player looks at them.
  details.addEventListener('toggle', () => {
    if (details.open && details.childElementCount === 1) details.append(...plotContent(ctx, plot, words));
  });
  return details;
}
