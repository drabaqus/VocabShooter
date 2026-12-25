import { DAILY_MINUTES, GOALS, type DailyMinutes, type GoalId } from '../config/goals';
import type { UiText } from '../core/text';
import type { CefrLevel, LanguageCode } from '../core/types';
import { button, el } from './dom';
import { picker } from './picker';

/** What the player learns; every change counts at once. */
export interface PlanChoices {
  readonly languages: readonly LanguageCode[];
  readonly language: LanguageCode;
  readonly goal: GoalId;
  readonly level: CefrLevel;
  readonly levels: readonly CefrLevel[];
  readonly minutes: DailyMinutes;
  setLanguage(code: LanguageCode): void;
  setGoal(goal: GoalId): void;
  setLevel(level: CefrLevel): void;
  setMinutes(minutes: DailyMinutes): void;
  /** For players who do not know their level. */
  test(): void;
  done(): void;
}

/** Everything the player chose at the start, on one sheet. */
export function planSheet(text: UiText, plan: PlanChoices): HTMLElement[] {
  const about = el('p', text.t(`level.${plan.level}`), 'muted small');
  const setLevel = (level: CefrLevel): void => {
    plan.setLevel(level);
    about.textContent = text.t(`level.${level}`);
  };
  return [
    ...(plan.languages.length < 2 ? [] : [
      picker('plan-language', text.t('sheet.language'), plan.languages.map((code) => ({ value: code, label: text.t(`language.${code}`) })), plan.language, (code) => plan.setLanguage(code)),
    ]),
    picker('plan-goal', text.t('sheet.goal'), GOALS.map(({ id, icon }) => ({ value: id, label: `${icon} ${text.t(`goal.${id}`)}` })), plan.goal, (goal) => plan.setGoal(goal), 2),
    picker('plan-level', text.t('sheet.level'), plan.levels.map((level) => ({ value: level, label: level })), plan.level, setLevel, 3),
    about,
    button(text.t('sheet.test'), 'secondary', () => plan.test()),
    picker('plan-minutes', text.t('sheet.minutes'), DAILY_MINUTES.map((minutes) => ({ value: minutes, label: text.t('sheet.minutes.option', { minutes }) })), plan.minutes, (minutes) => plan.setMinutes(minutes), 3),
    button(text.t('sheet.done'), 'primary', () => plan.done()),
  ];
}
