import type { UiText } from '../core/text';
import type { AppService } from '../services/AppService';
import { button, el } from './dom';

/** Tells whether the game works offline, and offers to put it on the phone. */
export function appPanel(text: UiText, app: AppService): HTMLElement {
  const panel = el('section', '', 'panel');
  const draw = (): void => {
    const parts = [el('h3', text.t('offline.title')), el('p', text.t(app.isOfflineReady() ? 'offline.ready' : 'offline.waiting'))];
    if (app.canInstall()) parts.push(button(text.t('offline.install'), 'secondary', () => void app.install()));
    else if (!app.isInstalled()) parts.push(el('p', text.t('offline.byHand'), 'muted small'));
    panel.replaceChildren(...parts);
  };
  draw();
  app.onChange(draw);
  return panel;
}
