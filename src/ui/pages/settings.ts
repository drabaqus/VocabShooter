import { FIRING_CHOICES, GAME_SPEEDS } from '../../config/game';
import { LISTENING_CHOICES } from '../../config/speech';
import { THEME_CHOICES } from '../../config/theme';
import { accountPanel } from '../accountPanel';
import { appPanel } from '../appPanel';
import { backupPanel } from '../backupPanel';
import { button, el } from '../dom';
import { soundButton } from '../soundButton';
import { voiceTest } from '../voiceTest';
import type { MenuPage, PageContext } from './MenuPage';

/** One choice of a few; the texts are `settings.<name>` and, unless said otherwise, `settings.<name>.<option>`. */
function picker<T extends string>(ctx: PageContext, name: string, options: readonly T[], current: T, choose: (option: T) => void, optionKey = `settings.${name}`): HTMLElement {
  const group = el('fieldset', '', 'choices');
  group.append(el('legend', ctx.text.t(`settings.${name}`)));
  for (const option of options) {
    const label = el('label', ctx.text.t(`${optionKey}.${option}`));
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = option;
    input.checked = option === current;
    input.addEventListener('change', () => choose(option));
    label.prepend(input);
    group.append(label);
  }
  return group;
}

function planPanel(ctx: PageContext): HTMLElement {
  const { goal, time } = ctx.plan();
  const panel = el('section', '', 'panel');
  panel.append(el('h3', ctx.text.t('settings.plan')), el('p', goal), el('p', time), button(ctx.text.t('settings.changePlan'), 'secondary', () => ctx.changePlan()));
  return panel;
}

export const settingsPage: MenuPage = {
  id: 'settings',
  titleKey: 'settings.title',

  render(ctx) {
    const help = el('details', '', 'panel');
    help.append(el('summary', ctx.text.t('settings.help')), el('p', ctx.text.t('menu.howToPlay')), el('p', ctx.text.t('menu.howToPlay.more')));
    return [
      ...(ctx.languages.length > 1 ? [picker(ctx, 'language', ctx.languages, ctx.language, (code) => ctx.setLanguage(code), 'language')] : []),
      picker(ctx, 'theme', THEME_CHOICES, ctx.theme(), (theme) => ctx.setTheme(theme)),
      picker(ctx, 'speed', GAME_SPEEDS, ctx.speed(), (speed) => ctx.setSpeed(speed)),
      el('p', ctx.text.t('settings.speedHint'), 'muted small'),
      picker(ctx, 'firing', FIRING_CHOICES, ctx.firing(), (choice) => ctx.setFiring(choice)),
      picker(ctx, 'listening', LISTENING_CHOICES, ctx.listening(), (choice) => ctx.setListening(choice)),
      soundButton(ctx.text, ctx.sound),
      ...voiceTest(ctx.text, ctx.voice),
      planPanel(ctx),
      accountPanel(ctx.text, ctx.account),
      appPanel(ctx.text, ctx.app),
      backupPanel(ctx.text, ctx.backup),
      help,
    ];
  },
};
