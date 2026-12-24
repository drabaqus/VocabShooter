import { GAME_RULES } from '../../config/game';
import type { WordStatus } from '../../core/learning/memory';
import { el } from '../dom';
import { listenButton } from '../listenButton';
import type { MenuPage, PageContext, WordInfo } from './MenuPage';

/** Mistakes come first: they are what the player can act on. */
const GROUPS: readonly WordStatus[] = ['mistake', 'learning', 'strong'];

function group(ctx: PageContext, status: WordStatus, words: readonly WordInfo[]): HTMLElement {
  const details = document.createElement('details');
  details.className = `word-group ${status}`;
  details.open = words.length > 0;
  details.append(el('summary', ctx.text.t(`words.${status}`, { count: words.length })));
  details.append(el('p', ctx.text.t('words.power', { hits: GAME_RULES.hitsToSelect[status] }), 'muted small'));
  const list = el('ul', '', 'words');
  for (const word of words) {
    const { answer, correct, wrong } = word;
    const row = el('li');
    row.append(listenButton(ctx.text, word, ctx.say), el('bdi', answer), el('span', ctx.text.t('words.counts', { correct, wrong }), 'counts'));
    list.append(row);
  }
  details.append(list);
  return details;
}

export const wordsPage: MenuPage = {
  id: 'words',
  icon: '📖',
  titleKey: 'words.title',

  render(ctx) {
    const words = ctx.words();
    if (words.length === 0) return [el('p', ctx.text.t('words.empty'))];
    return [
      el('p', ctx.text.t('words.legend'), 'muted small'),
      ...GROUPS.map((status) => group(ctx, status, words.filter((word) => word.status === status))),
    ];
  },
};
