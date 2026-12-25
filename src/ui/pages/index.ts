import { badgesPage } from './badges';
import { gardenPage } from './garden';
import { levelsPage } from './levels';
import type { MenuPage } from './MenuPage';
import { plotsPage } from './plots';
import { practicePage } from './practice';
import { profilePage } from './profile';
import { settingsPage } from './settings';
import { shopPage } from './shop';
import { wordsPage } from './words';
import { workshopPage } from './workshop';

export type { LevelInfo, MenuPage, PageContext, WordInfo, WorkshopView } from './MenuPage';

export interface Tab {
  /** Its label is the locale text `tab.<id>`. */
  readonly id: string;
  readonly icon: string;
  /** Several pages get a switch at the top; none means the home screen. */
  readonly pages: readonly MenuPage[];
}

export const HOME_TAB_ID = 'home';

/** Registry of the bottom tabs, in order. */
export const tabs: readonly Tab[] = [
  { id: HOME_TAB_ID, icon: '🏠', pages: [] },
  { id: 'practice', icon: '🎯', pages: [practicePage, levelsPage] },
  { id: 'farm', icon: '🌾', pages: [gardenPage, plotsPage, workshopPage, shopPage] },
  { id: 'words', icon: '📖', pages: [wordsPage] },
  { id: 'me', icon: '👤', pages: [profilePage, badgesPage, settingsPage] },
];

export const menuPages: ReadonlyMap<string, MenuPage> = new Map(tabs.flatMap((tab) => tab.pages).map((page) => [page.id, page]));

export const tabOf = (pageId: string): Tab | undefined => tabs.find((tab) => tab.pages.some((page) => page.id === pageId));
