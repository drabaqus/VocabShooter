import type { BackStack } from './BackStack';
import { button, el } from './dom';

/** A panel that slides up over any screen. The phone's back button, a tap beside it or ✕ closes it. */
export class Sheet {
  private dialog: HTMLDialogElement | null = null;
  private isClosing = false;

  constructor(private readonly host: HTMLElement, private readonly backStack: BackStack, private readonly closeLabel: string) {}

  open(title: string, children: readonly HTMLElement[], onClosed: () => void = () => undefined): void {
    if (this.dialog !== null) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'sheet';
    dialog.setAttribute('aria-label', title);
    const head = el('header', '', 'sheet-head');
    const cross = button('✕', 'sheet-close', () => this.close());
    cross.setAttribute('aria-label', this.closeLabel);
    head.append(el('h2', title), cross);
    const body = el('div', '', 'sheet-body card');
    body.append(head, ...children);
    dialog.append(body);
    // The body covers the whole dialog, so only the dimmed page behind it hits the dialog itself.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) this.close();
    });
    for (const event of ['cancel', 'close']) {
      dialog.addEventListener(event, (e) => {
        e.preventDefault();
        this.close();
      });
    }
    this.host.append(dialog);
    this.dialog = dialog;
    this.isClosing = false;
    dialog.showModal();
    this.backStack.push(() => {
      this.remove();
      onClosed();
    });
  }

  isOpen(): boolean {
    return this.dialog !== null;
  }

  /** Closes it and gives its history entry back; `then` replaces what closing would have done. */
  close(then?: () => void): void {
    // Going back is asynchronous; a second tap must not go back twice.
    if (this.dialog === null || this.isClosing) return;
    this.isClosing = true;
    this.backStack.back(then === undefined ? undefined : () => {
      this.remove();
      then();
    });
  }

  /** Closes it for a screen that takes over its history entry, such as a game. */
  leave(then: () => void): void {
    if (this.dialog === null || this.isClosing) return;
    this.remove();
    then();
  }

  private remove(): void {
    this.dialog?.remove();
    this.dialog = null;
  }
}
