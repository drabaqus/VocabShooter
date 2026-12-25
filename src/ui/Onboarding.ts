import { DAILY_MINUTES, DAILY_PLANS, GOALS, type DailyMinutes, type GoalId } from '../config/goals';
import type { UiText } from '../core/text';
import type { CefrLevel, LanguageCode } from '../core/types';
import type { BackStack } from './BackStack';
import { button, el } from './dom';
import type { Menu } from './menu';

export interface LearningPlan {
  readonly goal: GoalId;
  /** Null when the player wants a short test instead. */
  readonly level: CefrLevel | null;
  readonly minutes: DailyMinutes;
}

interface Choice {
  readonly label: string;
  readonly note?: string;
  choose(): void;
}

const STEP_COUNT = 3;

/** Three one-tap questions. The phone's back button returns to the previous question. */
export class Onboarding {
  constructor(
    private readonly menu: Menu,
    private readonly text: UiText,
    private readonly backStack: BackStack,
    private readonly levels: readonly CefrLevel[],
    private readonly hasGoalWords: (goal: GoalId) => boolean,
    private readonly onDone: (plan: LearningPlan) => void,
    /** Shown under the first question, for players who have a backup. */
    private readonly firstStepExtras: () => readonly HTMLElement[],
  ) {}

  /** Only for players who can choose between languages. */
  askLanguage(codes: readonly LanguageCode[], choose: (code: LanguageCode) => void): void {
    this.ask(null, 'plan.language', codes.map((code) => ({ label: this.text.t(`language.${code}`), choose: () => choose(code) })), this.firstStepExtras());
  }

  /** The only question for a player who starts another language. */
  askOnlyLevel(onDone: (level: CefrLevel | null) => void, others: { readonly codes: readonly LanguageCode[]; choose(code: LanguageCode): void }): void {
    const wayBack = others.codes.map((code) => button(this.text.t('plan.backTo', { name: this.text.t(`language.${code}`) }), 'secondary', () => others.choose(code)));
    this.ask(null, 'plan.level', this.levelChoices((level) => () => onDone(level)), wayBack);
  }

  start(): void {
    this.ask(1, 'plan.goal', GOALS.map(({ id, icon }) => ({
      label: `${icon} ${this.text.t(`goal.${id}`)}`,
      // Honest about goals whose words are not written yet.
      ...(this.hasGoalWords(id) ? {} : { note: this.text.t('plan.baseOnly') }),
      choose: () => this.next(() => this.start(), () => this.askLevel(id)),
    })), this.firstStepExtras());
  }

  private askLevel(goal: GoalId): void {
    const choose = (level: CefrLevel | null) => () => this.next(() => this.askLevel(goal), () => this.askTime(goal, level));
    this.ask(2, 'plan.level', this.levelChoices(choose));
  }

  private levelChoices(choose: (level: CefrLevel | null) => () => void): readonly Choice[] {
    return [
      ...this.levels.map((level) => ({ label: level, note: this.text.t(`level.${level}`), choose: choose(level) })),
      { label: this.text.t('plan.unsure'), note: this.text.t('plan.unsureNote'), choose: choose(null) },
    ];
  }

  private askTime(goal: GoalId, level: CefrLevel | null): void {
    this.ask(STEP_COUNT, 'plan.time', DAILY_MINUTES.map((minutes) => ({
      label: this.text.t('plan.minutes', { minutes }),
      note: this.text.t('plan.answers', { count: DAILY_PLANS[minutes].dailyGoal }),
      choose: () => this.onDone({ goal, level, minutes }),
    })));
  }

  private next(back: () => void, show: () => void): void {
    this.backStack.push(back);
    show();
  }

  private ask(step: number | null, questionKey: string, choices: readonly Choice[], extras: readonly HTMLElement[] = []): void {
    const list = el('div', '', 'choice-list');
    for (const { label, note, choose } of choices) {
      const node = button('', 'step', choose);
      node.append(el('strong', label));
      if (note !== undefined) node.append(el('span', note));
      list.append(node);
    }
    this.menu.showScreen([
      ...(step === null ? [] : [el('p', this.text.t('plan.step', { step, total: STEP_COUNT }), 'muted small')]),
      el('h2', this.text.t(questionKey)),
      list,
      ...extras,
    ]);
  }
}
