import { GAME_RULES } from '../../config/game';
import type { WordStatus } from '../../core/learning/memory';
import { bar, button, el } from '../dom';
import { listenButton } from '../listenButton';
import type { MenuPage, PageContext, WordInfo } from './MenuPage';

/** Mistakes come first: they are what the player can act on. */
const GROUPS: readonly WordStatus[] = ['mistake', 'learning', 'strong'];

function wordList(ctx: PageContext, status: WordStatus, words: readonly WordInfo[]): readonly HTMLElement[] {
  if (words.length === 0) return [el('p', ctx.text.t('words.none'), 'muted')];
  const list = el('ul', '', 'words');
  for (const word of words) {
    const { answer, correct, wrong } = word;
    const row = el('li');
    row.append(listenButton(ctx.text, word, ctx.say), el('bdi', answer), el('span', ctx.text.t('words.counts', { correct, wrong }), 'counts small'));
    list.append(row);
  }
  return [el('p', ctx.text.t('words.power', { hits: GAME_RULES.hitsToSelect[status] }), 'muted small'), list];
}

export const wordsPage: MenuPage = {
  id: 'words',
  titleKey: 'words.title',

  render(ctx) {
    const words = ctx.words();
    if (words.length === 0) return [el('p', ctx.text.t('words.empty'))];
    const wordsOf = (status: WordStatus) => words.filter((word) => word.status === status);
    const shown = el('section', '', 'panel word-group');
    const tabs = GROUPS.map((status) => {
      const node = button('', `word-tab ${status}`, () => show(status));
      node.append(el('strong', ctx.text.t('words.count', { count: wordsOf(status).length })), el('span', ctx.text.t(`words.${status}`)));
      return { status, node };
    });
    const show = (chosen: WordStatus): void => {
      for (const { status, node } of tabs) node.setAttribute('aria-pressed', String(status === chosen));
      shown.replaceChildren(...wordList(ctx, chosen, wordsOf(chosen)));
    };
    show(GROUPS.find((status) => wordsOf(status).length > 0) ?? 'mistake');
    const group = el('div', '', 'word-tabs');
    group.append(...tabs.map(({ node }) => node));
    return [bar([...GROUPS].reverse().map((status) => [status, wordsOf(status).length]), words.length), group, shown];
  },
};
