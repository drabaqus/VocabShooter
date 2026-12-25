import type { UiText } from '../core/text';
import { el } from './dom';
import { BOSS_PICTURES } from './views/bossPictures';

export interface PathView {
  /** Counted from 1; the lands repeat. */
  readonly landNumber: number;
  readonly landId: string;
  readonly bossId: string;
  /** Index of the step to play next. */
  readonly current: number;
  readonly steps: ReadonlyArray<{ readonly kind: string; readonly icon: string }>;
}

/** What the player has to reach, as in `step.boss.goal`. */
export const stepGoal = (text: UiText, { steps, current, bossId }: PathView): string =>
  text.t(`step.${steps[current]?.kind ?? 'normal'}.goal`, { boss: text.t(`boss.${bossId}`) });

function stepNode(text: UiText, view: PathView, index: number): HTMLElement {
  const { kind = '', icon = '' } = view.steps[index] ?? {};
  const isDone = index < view.current;
  const node = el('li', isDone ? '✓' : icon, isDone ? 'done' : index === view.current ? 'current' : undefined);
  if (index === view.current) node.setAttribute('aria-current', 'step');
  // Pictures say nothing to a screen reader.
  node.setAttribute('aria-label', text.t(`step.${kind}`));
  // The boss waits at the end of every land.
  const picture = index === view.steps.length - 1 ? BOSS_PICTURES[view.bossId] : undefined;
  if (picture !== undefined) {
    node.textContent = '';
    node.classList.add('boss');
    node.style.backgroundImage = `url("${picture}")`;
  }
  return node;
}

/** The land the player is in, with its steps. */
export function pathMap(text: UiText, view: PathView): HTMLElement {
  const panel = el('section', '', 'panel path-panel');
  const steps = el('ol', '', 'path-steps');
  steps.append(...view.steps.map((_, index) => stepNode(text, view, index)));
  const kind = view.steps[view.current]?.kind ?? 'normal';
  panel.append(
    el('h3', text.t('path.land', { number: view.landNumber, land: text.t(`land.${view.landId}`) })),
    steps,
    el('p', text.t('path.step', { step: view.current + 1, name: text.t(`step.${kind}`) }), 'due'),
    el('p', stepGoal(text, view), 'small'),
  );
  return panel;
}
