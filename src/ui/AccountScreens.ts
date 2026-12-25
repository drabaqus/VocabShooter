import type { UiText } from '../core/text';
import type { AccountFailure } from '../services/cloud/CloudBackend';
import { button, el } from './dom';
import type { Menu } from './menu';

export interface AccountFlow {
  prepare(): Promise<boolean>;
  signIn(): Promise<'signedIn' | 'otherPlayer' | AccountFailure>;
  replacePlayer(): Promise<boolean>;
  cancelSignIn(): Promise<void>;
  delete(): Promise<'deleted' | AccountFailure>;
}

/** Each is a locale text `privacy.<id>` with a heading `privacy.<id>.title`. */
const PRIVACY_PARTS = ['what', 'where', 'who', 'why', 'rights', 'age', 'without', 'contact'] as const;

/** The screens around signing in. Every one says what happens before it happens. */
export class AccountScreens {
  constructor(
    private readonly menu: Menu,
    private readonly text: UiText,
    private readonly flow: AccountFlow,
    private readonly facts: { readonly minAge: number; readonly contactUrl: string; readonly contactEmail: string },
    /** The progress in memory is out of date; starts the app again. */
    private readonly onProgressChanged: () => void,
  ) {}

  signIn(onBack: () => void): void {
    const { text } = this;
    const status = this.statusLine();
    const go = button(text.t('account.signIn'), 'primary', () => {
      go.disabled = true;
      status.textContent = text.t('account.waiting');
      void this.flow.signIn().catch((): AccountFailure => 'failed').then((outcome) => {
        if (outcome === 'signedIn') return this.onProgressChanged();
        if (outcome === 'otherPlayer') return this.otherPlayer(onBack);
        go.disabled = false;
        status.textContent = text.t(`account.${outcome}`);
      });
    });
    go.disabled = true;
    this.menu.showScreen([
      el('h2', text.t('account.signIn')),
      el('p', text.t('account.about')),
      el('p', text.t('account.stored')),
      el('p', text.t('account.age', { age: this.facts.minAge }), 'muted small'),
      button(text.t('privacy.title'), 'secondary', () => this.privacy(() => this.signIn(onBack))),
      status,
    ], { actions: [go, button(text.t('account.back'), 'secondary', onBack)] });
    void this.flow.prepare().then((isReady) => {
      go.disabled = !isReady;
      if (!isReady) status.textContent = text.t('account.offline');
    });
  }

  delete(onBack: () => void): void {
    const { text } = this;
    const status = this.statusLine();
    const go = button(text.t('account.delete.confirm'), 'primary', () => {
      go.disabled = true;
      status.textContent = text.t('account.waiting');
      void this.flow.delete().catch((): AccountFailure => 'failed').then((outcome) => {
        if (outcome === 'deleted') return this.menu.showMessage('account.deleted', [text.t('account.deleted.about')], 'account.back', onBack);
        go.disabled = false;
        status.textContent = text.t(`account.${outcome}`);
      });
    });
    this.menu.showScreen([el('h2', text.t('account.delete')), el('p', text.t('account.delete.about')), el('p', text.t('account.delete.again')), status],
      { actions: [go, button(text.t('account.back'), 'secondary', onBack)] });
  }

  privacy(onBack: () => void): void {
    const { text } = this;
    const contact = Object.assign(document.createElement('a'), { href: this.facts.contactUrl, textContent: text.t('privacy.link', { email: this.facts.contactEmail }) });
    this.menu.showScreen([
      el('h2', text.t('privacy.title')),
      ...PRIVACY_PARTS.map((id) => {
        const part = el('section', '', 'panel');
        part.append(el('h3', text.t(`privacy.${id}.title`)), el('p', text.t(`privacy.${id}`, { age: this.facts.minAge })));
        return part;
      }),
      contact,
    ], { actions: [button(text.t('account.back'), 'secondary', onBack)] });
  }

  /** Two people on one phone must not end up with each other's progress. */
  private otherPlayer(onBack: () => void): void {
    const { text } = this;
    const status = this.statusLine();
    const go = button(text.t('account.other.replace'), 'primary', () => {
      go.disabled = true;
      void this.flow.replacePlayer().catch(() => false).then((isDone) => {
        if (isDone) return this.onProgressChanged();
        status.textContent = text.t('account.failed');
      });
    });
    this.menu.showScreen([el('h2', text.t('account.other')), el('p', text.t('account.other.about')), status], {
      actions: [go, button(text.t('backup.cancel'), 'secondary', () => {
        void this.flow.cancelSignIn().catch(() => undefined);
        onBack();
      })],
    });
  }

  private statusLine(): HTMLElement {
    const line = el('p', '', 'muted small');
    line.setAttribute('role', 'status');
    return line;
  }
}
