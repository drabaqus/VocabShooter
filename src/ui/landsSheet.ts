import type { UiText } from '../core/text';
import { el } from './dom';
import type { PathView } from './pathMap';
import { BOSS_PICTURES } from './views/bossPictures';

export interface LandView extends PathView {
  readonly state: 'done' | 'current' | 'ahead';
}

function stepRows(text: UiText, { steps, current }: LandView): HTMLElement {
  const list = el('ol', '', 'land-steps');
  steps.forEach(({ kind, icon }, index) => {
    const row = el('li', `${index < current ? '✅' : icon} ${text.t(`step.${kind}`)}`);
    if (index === current) {
      row.setAttribute('aria-current', 'step');
      row.append(' ', el('span', text.t('path.here'), 'here small'));
    }
    list.append(row);
  });
  return list;
}

/** The lands behind and ahead of the player, with the steps of the one they are in. */
export function landsList(text: UiText, lands: readonly LandView[]): HTMLElement {
  const list = el('ol', '', 'lands');
  for (const land of lands) {
    const row = el('li', '', `land ${land.state}`);
    const picture = el('span', '', 'land-boss');
    picture.style.backgroundImage = `url("${BOSS_PICTURES[land.bossId] ?? ''}")`;
    const words = el('div');
    const state = land.state === 'current' ? text.t('path.progress', { step: land.current + 1, total: land.steps.length }) : text.t(`path.${land.state}`);
    words.append(el('strong', text.t('path.land', { number: land.landNumber, land: text.t(`land.${land.landId}`) })), el('span', state, 'small'));
    row.append(picture, words);
    if (land.state === 'current') row.append(stepRows(text, land));
    list.append(row);
  }
  return list;
}
