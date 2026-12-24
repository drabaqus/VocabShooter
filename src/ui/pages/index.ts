import { gardenPage } from './garden';
import type { MenuPage } from './MenuPage';
import { pathPage } from './path';
import { profilePage } from './profile';
import { settingsPage } from './settings';
import { wordsPage } from './words';

export type { LevelInfo, MenuPage, PageContext, WordInfo } from './MenuPage';

/** Registry in menu order. */
export const menuPages: ReadonlyMap<string, MenuPage> = new Map(
  [profilePage, gardenPage, wordsPage, pathPage, settingsPage].map((page) => [page.id, page]),
);

export const GARDEN_PAGE_ID = gardenPage.id;
export const LEVEL_PAGE_ID = pathPage.id;
