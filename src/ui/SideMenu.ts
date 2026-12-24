import type { BackStack } from './BackStack';
import { button, el } from './dom';
import type { Menu } from './menu';
import type { MenuPage, PageContext } from './pages';

/** The side menu and its pages. The phone's back button closes it. */
export class SideMenu {
  private isOpen = false;
  private isClosing = false;
  private currentPage: string | null = null;

  constructor(
    private readonly menu: Menu,
    private readonly pages: ReadonlyMap<string, MenuPage>,
    private readonly ctx: PageContext,
    private readonly backStack: BackStack,
    /** Draws the screen the menu was opened from. */
    private readonly showHome: () => void,
  ) {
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
    // Drawing the same page again, as after buying something, must not jump to the top.
    const isRedraw = this.currentPage === id;
    this.currentPage = id;
    this.menu.showCard([
      el('h2', text.t(page.titleKey)),
      ...page.render(this.ctx),
      button(text.t('nav.back'), 'secondary', () => this.close()),
    ], false, isRedraw);
  }

  close(): void {
    // Going back is asynchronous; a second tap must not go back twice.
    if (!this.isOpen || this.isClosing) return;
    this.isClosing = true;
    this.backStack.back();
  }

  /** Forgets the menu without going back, for when a new game takes over its history entry. */
  release(): void {
    this.isOpen = false;
    this.isClosing = false;
    this.currentPage = null;
  }

  private enter(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.backStack.push(() => {
      this.release();
      this.showHome();
    });
  }
}
