import { button, el } from '../dom';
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

/** Levels as a path. All levels with words stay open: a player may already know the first ones. */
export const pathPage: MenuPage = {
  id: 'path',
  icon: '🪜',
  titleKey: 'path.title',

  render(ctx) {
    const list = el('ol', '', 'path');
    list.append(...ctx.levels().map((info) => step(ctx, info)));
    return [el('p', ctx.text.t('path.hint'), 'muted small'), list];
  },
};
