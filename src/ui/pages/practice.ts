import { button, el } from '../dom';
import { gameCards } from '../gameCards';
import { wordsBar } from '../progressPanel';
import type { LevelInfo, MenuPage, PageContext } from './MenuPage';

function step(ctx: PageContext, { level, progress }: LevelInfo): HTMLElement {
  const item = el('li');
  const isCurrent = level === ctx.currentLevel();
  const node = button('', isCurrent ? 'step current' : 'step', () => ctx.playLevel(level));
  node.append(el('strong', level));
  if (progress === null) {
    node.disabled = true;
    node.append(el('span', ctx.text.t('path.soon')));
  } else {
    const seen = progress.strong + progress.learning + progress.mistakes;
    node.append(el('span', ctx.text.t('path.seen', { seen, total: progress.total })), wordsBar(progress));
    if (isCurrent) {
      node.setAttribute('aria-current', 'step');
      node.append(el('span', ctx.text.t('path.here'), 'here'));
    }
  }
  item.append(node);
  return item;
}

/** Free play: games, reviews and levels. All levels with words stay open: a player may already know the first ones. */
export const practicePage: MenuPage = {
  id: 'practice',
  titleKey: 'practice.title',

  render(ctx) {
    const list = el('ol', '', 'path');
    list.append(...ctx.levels().map((info) => step(ctx, info)));
    const thirsty = ctx.words().filter(({ plant }) => plant.thirsty).length;
    const review = button(ctx.text.t('practice.review'), 'step', () => ctx.waterGarden());
    review.disabled = thirsty === 0;
    review.append(el('span', ctx.text.t(thirsty === 0 ? 'garden.allFresh' : 'practice.waiting', { count: thirsty }), 'small'));
    return [el('h3', ctx.text.t('games.title')), gameCards(ctx.text, ctx.games(), (id) => ctx.playGame(id)), review, el('h3', ctx.text.t('path.title')), el('p', ctx.text.t('path.hint'), 'muted small'), list];
  },
};
