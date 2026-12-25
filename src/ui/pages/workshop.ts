import type { UiText } from '../../core/text';
import { button, el } from '../dom';
import { coinsLabel } from '../farmPanel';
import { thingArt } from '../thingArt';
import { paintCannon } from '../views/barrel';
import { paintBurst } from '../views/burst';
import type { MenuPage, PageContext, WorkshopItem, WorkshopView } from './MenuPage';

const ID = 'workshop';
const PICTURE_PX = 240;

function picture(paint: (ctx: CanvasRenderingContext2D, size: number) => Promise<void>): HTMLElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PICTURE_PX;
  canvas.className = 'cannon-picture';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  // Only decoration: without it the workshop still works.
  if (ctx !== null) paint(ctx, PICTURE_PX).catch(() => undefined);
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

function item(ctx: PageContext, coins: number, { id, level, maxLevel, price }: WorkshopItem, art: HTMLElement, name: string, lines: readonly string[], buyKey = 'workshop.hire'): HTMLElement {
  const { text } = ctx;
  const panel = el('section', '', 'panel upgrade');
  const about = el('div');
  about.append(
    el('h3', name),
    ...(maxLevel === 1 ? [] : [el('p', level === 0 ? text.t('workshop.notYet') : text.t('workshop.level', { level, max: maxLevel }), 'muted small')]),
    ...lines.map((line) => el('p', line, 'small')),
  );
  panel.append(art, about);
  if (price === null) panel.append(el('p', text.t(maxLevel === 1 ? 'workshop.owned' : 'workshop.max'), 'upgrade-buy'));
  else {
    const buy = button(text.t(level === 0 ? buyKey : 'workshop.upgrade', { price }), 'primary upgrade-buy', () => {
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
    const { coins, cannon, rapid, helpers } = ctx.workshop();
    const next = (line: string): string => text.t('workshop.next', { line });
    return [
      coinsLabel(text, coins),
      item(ctx, coins, cannon, picture((canvas, size) => paintCannon(canvas, size, cannon.skin)), text.t('cannon.name'), [
        cannonEffect(text, cannon.now),
        ...(cannon.next === null ? [] : [next(cannonEffect(text, cannon.next, cannon.now))]),
      ]),
      item(ctx, coins, rapid, picture(paintBurst), text.t('rapid.name'), [text.t('rapid.about')], 'workshop.buy'),
      ...helpers.map((helper) => {
        const art = thingArt(helper.id, helper.icon);
        const about = (count: number): string => text.t(`helper.${helper.id}.about`, { count });
        const lines = [
          ...(helper.amount === null ? [] : [about(helper.amount)]),
          ...(helper.nextAmount === null ? [] : [helper.amount === null ? about(helper.nextAmount) : next(about(helper.nextAmount))]),
        ];
        return item(ctx, coins, helper, art, text.t(`helper.${helper.id}`), lines);
      }),
      el('p', text.t('workshop.hint'), 'muted small'),
    ];
  },
};
