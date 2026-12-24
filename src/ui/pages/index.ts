import { badgesPage } from './badges';
import { gardenPage } from './garden';
import type { MenuPage } from './MenuPage';
import { pathPage } from './path';
import { profilePage } from './profile';
import { settingsPage } from './settings';
import { shopPage } from './shop';
import { wordsPage } from './words';

export type { LevelInfo, MenuPage, PageContext, WordInfo } from './MenuPage';

/** Registry in menu order. */
export const menuPages: ReadonlyMap<string, MenuPage> = new Map(
  [profilePage, gardenPage, shopPage, badgesPage, wordsPage, pathPage, settingsPage].map((page) => [page.id, page]),
);

export const GARDEN_PAGE_ID = gardenPage.id;
export const LEVEL_PAGE_ID = pathPage.id;
