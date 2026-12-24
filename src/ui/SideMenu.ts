import { button, el } from './dom';
import type { Menu } from './menu';
import type { MenuPage, PageContext } from './pages';

/**
 * The side menu and its pages. Opening it adds one browser history entry, so the phone's
 * back button returns to the game screen instead of leaving the site.
 */
export class SideMenu {
  private isOpen = false;
  private afterClose: (() => void) | null = null;

  constructor(
    private readonly menu: Menu,
    private readonly pages: ReadonlyMap<string, MenuPage>,
    private readonly ctx: PageContext,
    /** Draws the screen the menu was opened from. */
    private readonly showHome: () => void,
  ) {
    window.addEventListener('popstate', () => this.onClosed());
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  open(): void {
    this.enter();
    const { text } = this.ctx;
    const layer = el('div', '', 'drawer-layer');
    layer.addEventListener('click', (e) => {
      if (e.target === layer) this.close();
    });
    const nav = el('nav', '', 'drawer');
    nav.setAttribute('aria-label', text.t('nav.open'));
    for (const page of this.pages.values()) {
      nav.append(button(`${page.icon} ${text.t(page.titleKey)}`, 'drawer-item', () => this.openPage(page.id)));
    }
    nav.append(button(text.t('nav.close'), 'secondary', () => this.close()));
    layer.append(nav);
    this.menu.showOver(layer);
  }

  openPage(id: string): void {
    const page = this.pages.get(id);
    if (page === undefined) return;
    this.enter();
    const { text } = this.ctx;
    this.menu.showCard([
      el('h2', text.t(page.titleKey)),
      ...page.render(this.ctx),
      button(text.t('nav.back'), 'secondary', () => this.close()),
    ], false);
  }

  /** Closes the menu, then runs the given action instead of returning to the previous screen. */
  close(then?: () => void): void {
    if (!this.isOpen || this.afterClose !== null) return;
    this.afterClose = then ?? this.showHome;
    history.back();
  }

  private enter(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    history.pushState(null, '');
  }

  private onClosed(): void {
    // Also fires for the browser's forward button, which must not disturb a running game.
    if (!this.isOpen) return;
    this.isOpen = false;
    const next = this.afterClose ?? this.showHome;
    this.afterClose = null;
    next();
  }
}
