import { GUIDES, type GuideId } from '../config/guides';
import type { UiText } from '../core/text';
import { el } from './dom';

export const guideTitle = (text: UiText, id: GuideId): string => text.t(GUIDES[id].titleKey);

/** How a game is played, in a few short lines with a picture each. */
export function guideLines(text: UiText, id: GuideId): HTMLElement {
  const list = el('ul', '', 'guide');
  GUIDES[id].icons.forEach((icon, index) => {
    const row = el('li');
    const picture = el('span', icon, 'guide-icon');
    picture.setAttribute('aria-hidden', 'true');
    row.append(picture, el('span', text.t(`guide.${id}.${index + 1}`)));
    list.append(row);
  });
  return list;
}
