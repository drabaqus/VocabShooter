import type { BackStack } from './BackStack';
import { button, el } from './dom';
import type { Menu } from './menu';
import { HOME_TAB_ID, tabOf, tabs, type MenuPage, type PageContext } from './pages';

/** The tabs at the bottom and their pages. The phone's back button leads from any page to the home tab. */
export class TabNav {
  private isAway = false;
  private isLeaving = false;
  private currentPage: string | null = null;

  constructor(
    private readonly menu: Menu,
    private readonly pages: ReadonlyMap<string, MenuPage>,
    private readonly ctx: PageContext,
    private readonly backStack: BackStack,
    private readonly showHome: () => void,
  ) {}

  /** The tab bar, for the menu to put under a screen. */
  bar(): HTMLElement {
    const { text } = this.ctx;
    const nav = el('nav', '', 'tabs');
    nav.setAttribute('aria-label', text.t('nav.label'));
    const active = this.currentPage === null ? HOME_TAB_ID : tabOf(this.currentPage)?.id;
    for (const tab of tabs) {
      const node = button('', 'tab', () => this.openTab(tab.id));
      const icon = el('span', tab.icon, 'tab-icon');
      icon.setAttribute('aria-hidden', 'true');
      node.append(icon, el('span', text.t(`tab.${tab.id}`)));
      if (tab.id === active) node.setAttribute('aria-current', 'page');
      nav.append(node);
    }
    return nav;
  }

  openPage(id: string): void {
    const page = this.pages.get(id);
    if (page === undefined || this.isLeaving) return;
    if (!this.isAway) {
      this.isAway = true;
      this.backStack.push(() => {
        this.release();
        this.showHome();
      });
    }
    // Drawing the same page again, as after buying something, must not jump to the top.
    const isRedraw = this.currentPage === id;
    const siblings = tabOf(id)?.pages ?? [];
    const index = siblings.indexOf(page);
    const from = siblings.findIndex((sibling) => sibling.id === this.currentPage);
    this.currentPage = id;
    const action = page.action?.(this.ctx) ?? null;
    this.menu.showScreen([...this.heading(page), ...page.render(this.ctx)], {
      actions: action === null ? [] : [action],
      hasTabs: true,
      keepScroll: isRedraw,
      enterFrom: isRedraw || from < 0 ? null : index > from ? 1 : -1,
      onSwipe: (step) => {
        const next = siblings[index + step];
        if (next !== undefined) this.openPage(next.id);
      },
    });
  }

  /** Forgets the open page without going back, for when a new game takes over its history entry. */
  release(): void {
    this.isAway = false;
    this.isLeaving = false;
    this.currentPage = null;
  }

  private openTab(id: string): void {
    const first = tabs.find((tab) => tab.id === id)?.pages[0];
    if (first !== undefined) return this.openPage(first.id);
    if (!this.isAway) return this.showHome();
    // Going back is asynchronous; a second tap must not go back twice.
    if (this.isLeaving) return;
    this.isLeaving = true;
    this.backStack.back();
  }

  /** The page's title, or a switch when its tab holds several pages. */
  private heading(page: MenuPage): HTMLElement[] {
    const { text } = this.ctx;
    const siblings = tabOf(page.id)?.pages ?? [];
    if (siblings.length < 2) return [el('h2', text.t(page.titleKey))];
    const group = el('div', '', 'segments');
    for (const sibling of siblings) {
      const node = button(text.t(sibling.titleKey), 'segment', () => this.openPage(sibling.id));
      if (sibling.id === page.id) node.setAttribute('aria-current', 'page');
      group.append(node);
    }
    return [group];
  }
}
