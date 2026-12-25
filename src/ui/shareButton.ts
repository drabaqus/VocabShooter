import type { UiText } from '../core/text';
import { write } from './icons';
import type { ShareOutcome } from '../services/ShareService';
import { button } from './dom';

export function shareButton(text: UiText, share: () => Promise<ShareOutcome>): HTMLButtonElement {
  const node = button(text.t('share.button'), 'secondary', () => {
    void share().then((outcome) => {
      if (outcome === 'copied' || outcome === 'failed') write(node, text.t(`share.${outcome}`));
    });
  });
  return node;
}
