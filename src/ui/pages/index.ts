import type { MenuPage } from './MenuPage';
import { pathPage } from './path';
import { profilePage } from './profile';
import { settingsPage } from './settings';
import { wordsPage } from './words';

export type { LevelInfo, MenuPage, PageContext, WordInfo } from './MenuPage';

/** Registry in menu order. */
export const menuPages: ReadonlyMap<string, MenuPage> = new Map(
  [profilePage, wordsPage, pathPage, settingsPage].map((page) => [page.id, page]),
);

export const LEVEL_PAGE_ID = pathPage.id;
