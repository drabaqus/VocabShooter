import type { UiText } from '../core/text';
import { button, el } from './dom';

export type AccountStatus = 'idle' | 'saving' | 'saved' | 'failed' | 'gone';

export interface AccountActions {
  isSignedIn(): boolean;
  email(): string | null;
  status(): AccountStatus;
  onChange(listener: () => void): void;
  /** The player may sign in soon; fetches the code, without contacting Google. */
  expectSignIn(): void;
  openSignIn(): void;
  openDelete(): void;
  openPrivacy(): void;
  signOut(): void;
}

export function accountPanel(text: UiText, account: AccountActions): HTMLElement {
  const panel = el('section', '', 'panel');
  const draw = (): void => {
    const privacy = button(text.t('privacy.title'), 'secondary', () => account.openPrivacy());
    const status = el('p', account.status() === 'idle' ? '' : text.t(`account.status.${account.status()}`), 'muted small');
    status.setAttribute('role', 'status');
    const parts = account.isSignedIn()
      ? [
        // Addresses are left-to-right, whatever the language of the page.
        Object.assign(el('p', account.email() ?? text.t('account.signedIn')), { dir: 'auto' }),
        status,
        button(text.t('account.signOut'), 'secondary', () => account.signOut()),
        button(text.t('account.delete'), 'secondary', () => account.openDelete()),
      ]
      : [el('p', text.t('account.about')), status, button(text.t('account.signIn'), 'secondary', () => account.openSignIn())];
    panel.replaceChildren(el('h3', text.t('account.title')), ...parts, privacy);
  };
  draw();
  if (!account.isSignedIn()) account.expectSignIn();
  account.onChange(draw);
  return panel;
}

/** For the first screen: a new phone gets its progress back before any question. */
export function accountButton(text: UiText, account: Pick<AccountActions, 'isSignedIn' | 'openSignIn'>): HTMLElement {
  return account.isSignedIn()
    ? el('p', text.t('account.signedIn'), 'muted')
    : button(text.t('account.signIn'), 'secondary', () => account.openSignIn());
}
