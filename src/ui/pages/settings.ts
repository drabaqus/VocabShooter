import { GAME_SPEEDS } from '../../config/game';
import { el } from '../dom';
import type { MenuPage, PageContext } from './MenuPage';

function speedPicker(ctx: PageContext): HTMLElement {
  const group = el('fieldset', '', 'choices');
  group.append(el('legend', ctx.text.t('settings.speed')));
  for (const speed of GAME_SPEEDS) {
    const label = el('label', ctx.text.t(`settings.speed.${speed}`));
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'speed';
    input.value = speed;
    input.checked = speed === ctx.speed();
    input.addEventListener('change', () => ctx.setSpeed(speed));
    label.prepend(input);
    group.append(label);
  }
  return group;
}

export const settingsPage: MenuPage = {
  id: 'settings',
  icon: '⚙️',
  titleKey: 'settings.title',

  render(ctx) {
    const help = el('section', '', 'panel');
    help.append(el('h3', ctx.text.t('settings.help')), el('p', ctx.text.t('menu.howToPlay')));
    return [speedPicker(ctx), el('p', ctx.text.t('settings.speedHint'), 'muted small'), help];
  },
};
