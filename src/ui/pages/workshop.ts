import { thingArt } from '../farmPanel';
import type { UiText } from '../../core/text';
import { button, el } from '../dom';
import { coinsLabel } from '../farmPanel';
import { paintCannon } from '../views/barrel';
import type { MenuPage, PageContext, WorkshopItem, WorkshopView } from './MenuPage';

const ID = 'workshop';
const PICTURE_PX = 240;

function cannonPicture(skin: number): HTMLElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PICTURE_PX;
  canvas.className = 'cannon-picture';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  // Only decoration: without it the workshop still works.
  if (ctx !== null) paintCannon(ctx, PICTURE_PX, skin).catch(() => undefined);
  return canvas;
}

type Level = WorkshopView['cannon']['now'];

/** What a level can do; with `before`, strong hits only when there are more of them. */
function cannonEffect(text: UiText, level: Level, before: Level = null): string {
  if (level === null) return '';
  const parts = [level.fireRate > 1 ? text.t('cannon.speed', { percent: Math.round((level.fireRate - 1) * 100) }) : text.t('cannon.plain')];
  if (level.strongHits > (before?.strongHits ?? 0)) parts.push(text.t('cannon.strong', { count: level.strongHits }));
  return parts.join(' ');
}

function item(ctx: PageContext, coins: number, { id, level, maxLevel, price }: WorkshopItem, picture: HTMLElement, name: string, lines: readonly string[]): HTMLElement {
  const { text } = ctx;
  const panel = el('section', '', 'panel upgrade');
  const about = el('div');
  about.append(
    el('h3', name),
    el('p', level === 0 ? text.t('workshop.notYet') : text.t('workshop.level', { level, max: maxLevel }), 'muted small'),
    ...lines.map((line) => el('p', line, 'small')),
  );
  panel.append(picture, about);
  if (price === null) panel.append(el('p', text.t('workshop.max'), 'upgrade-buy'));
  else {
    const buy = button(text.t(level === 0 ? 'workshop.hire' : 'workshop.upgrade', { price }), 'primary upgrade-buy', () => {
      if (ctx.buyUpgrade(id)) ctx.openPage(ID);
    });
    buy.disabled = coins < price;
    panel.append(buy);
  }
  return panel;
}

export const workshopPage: MenuPage = {
  id: ID,
  titleKey: 'workshop.title',

  render(ctx) {
    const { text } = ctx;
    const { coins, cannon, helpers } = ctx.workshop();
    const next = (line: string): string => text.t('workshop.next', { line });
    return [
      coinsLabel(text, coins),
      item(ctx, coins, cannon, cannonPicture(cannon.skin), text.t('cannon.name'), [
        cannonEffect(text, cannon.now),
        ...(cannon.next === null ? [] : [next(cannonEffect(text, cannon.next, cannon.now))]),
      ]),
      ...helpers.map((helper) => {
        const picture = thingArt(helper.id) ?? el('span', helper.icon, 'helper-picture');
        picture.setAttribute('aria-hidden', 'true');
        const about = (count: number): string => text.t(`helper.${helper.id}.about`, { count });
        const lines = [
          ...(helper.amount === null ? [] : [about(helper.amount)]),
          ...(helper.nextAmount === null ? [] : [helper.amount === null ? about(helper.nextAmount) : next(about(helper.nextAmount))]),
        ];
        return item(ctx, coins, helper, picture, text.t(`helper.${helper.id}`), lines);
      }),
      el('p', text.t('workshop.hint'), 'muted small'),
    ];
  },
};
