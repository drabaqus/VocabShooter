import { el } from '../dom';
import { feedbackPanel } from '../feedbackPanel';
import { dailyPanel, wordsBar } from '../progressPanel';
import type { MenuPage, PageContext } from './MenuPage';

function facts(ctx: PageContext, strong: number): HTMLElement {
  const list = el('dl', '', 'facts');
  const rows: ReadonlyArray<readonly [string, string]> = [
    ['profile.level', ctx.currentLevel()],
    ['profile.bestScore', ctx.text.t('profile.number', { value: ctx.bestScore() })],
    ['profile.strong', ctx.text.t('profile.number', { value: strong })],
  ];
  for (const [key, value] of rows) {
    const row = el('div');
    row.append(el('dt', ctx.text.t(key)), el('dd', value));
    list.append(row);
  }
  return list;
}

export const profilePage: MenuPage = {
  id: 'profile',
  titleKey: 'profile.title',

  render(ctx) {
    const available = ctx.levels().flatMap(({ level, progress }) => (progress === null ? [] : [{ level, progress }]));
    const strong = available.reduce((sum, { progress }) => sum + progress.strong, 0);
    const levels = el('section', '', 'panel');
    for (const { level, progress } of available) {
      const percent = Math.round((progress.strong / Math.max(1, progress.total)) * 100);
      levels.append(el('p', ctx.text.t('profile.levelProgress', { level, percent })), wordsBar(progress));
    }
    const daily = available[0];
    return [
      ...(daily === undefined ? [] : [dailyPanel(ctx.text, daily.progress)]),
      facts(ctx, strong),
      levels,
      el('p', ctx.text.t('profile.strongMeaning'), 'muted small'),
      feedbackPanel(ctx.text, ctx.feedback),
    ];
  },
};
