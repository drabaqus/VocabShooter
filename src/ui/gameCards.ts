import type { UiText } from '../core/text';
import { button, el } from './dom';

export interface GameInfo {
  readonly id: string;
  readonly icon: string;
  readonly best: number;
  /** Words still to learn before it can be played; 0 when it is open. */
  readonly wordsNeeded: number;
}

/** The games of the practice tab, next to each other. */
export function gameCards<T extends GameInfo>(text: UiText, games: readonly T[], play: (id: T['id']) => void): HTMLElement {
  const list = el('div', '', 'game-cards');
  for (const { id, icon, best, wordsNeeded } of games) {
    const node = button('', 'step', () => play(id));
    const picture = el('span', icon, 'game-icon');
    picture.setAttribute('aria-hidden', 'true');
    node.append(picture, el('strong', text.t(`game.${id}`)), el('span', text.t(`game.${id}.about`), 'small'));
    if (wordsNeeded > 0) node.append(el('span', text.t('games.locked', { count: wordsNeeded }), 'here small'));
    else if (best > 0) node.append(el('span', text.t('menu.bestScore', { score: best }), 'here small'));
    node.disabled = wordsNeeded > 0;
    list.append(node);
  }
  return list;
}
