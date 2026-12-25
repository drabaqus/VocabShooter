import { button, el } from '../dom';
import { gameCards } from '../gameCards';
import type { MenuPage } from './MenuPage';

/** Free play: reviews and games. */
export const practicePage: MenuPage = {
  id: 'practice',
  titleKey: 'games.title',

  render(ctx) {
    const thirsty = ctx.words().filter(({ plant }) => plant.thirsty).length;
    const review = button(ctx.text.t('practice.review'), 'step review', () => ctx.waterGarden());
    review.disabled = thirsty === 0;
    review.append(el('span', ctx.text.t(thirsty === 0 ? 'garden.allFresh' : 'practice.waiting', { count: thirsty }), 'small'));
    return [review, gameCards(ctx.text, ctx.games(), (id) => ctx.playGame(id))];
  },
};
