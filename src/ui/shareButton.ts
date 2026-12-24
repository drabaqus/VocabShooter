import type { UiText } from '../core/text';
import type { ShareOutcome } from '../services/ShareService';
import { button } from './dom';

export function shareButton(text: UiText, share: () => Promise<ShareOutcome>): HTMLButtonElement {
  const node = button(text.t('share.button'), 'secondary', () => {
    void share().then((outcome) => {
      if (outcome === 'copied' || outcome === 'failed') node.textContent = text.t(`share.${outcome}`);
    });
  });
  return node;
}
