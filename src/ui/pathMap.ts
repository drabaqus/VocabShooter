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

/** Where the road is, in percent of its scene, from the elephant (0) up to the boss (1). It swings to both sides. */
const roadX = (t: number): number => 50 - 35 * Math.cos(t * 3 * Math.PI);
const roadY = (t: number): number => 88 - 70 * t;
const ROAD_POINTS = 60;
const SVG = 'http://www.w3.org/2000/svg';

function road(): SVGElement {
  const picture = document.createElementNS(SVG, 'svg');
  picture.setAttribute('viewBox', '0 0 100 100');
  picture.setAttribute('preserveAspectRatio', 'none');
  picture.setAttribute('aria-hidden', 'true');
  const points = Array.from({ length: ROAD_POINTS + 1 }, (_, i) => `${roadX(i / ROAD_POINTS)},${roadY(i / ROAD_POINTS)}`).join(' ');
  for (const name of ['road-shadow', 'road']) {
    const line = document.createElementNS(SVG, 'polyline');
    line.setAttribute('points', points);
    line.setAttribute('class', name);
    picture.append(line);
  }
  return picture;
}

function stepNode(text: UiText, view: PathView, index: number): HTMLElement {
  const { kind = '', icon = '' } = view.steps[index] ?? {};
  const isDone = index < view.current;
  const node = el('li', isDone ? '✓' : icon, isDone ? 'done' : index === view.current ? 'current' : undefined);
  if (index === view.current) node.setAttribute('aria-current', 'step');
  // Pictures say nothing to a screen reader.
  node.setAttribute('aria-label', text.t(`step.${kind}`));
  const along = index / Math.max(1, view.steps.length - 1);
  node.style.left = `${roadX(along)}%`;
  node.style.top = `${roadY(along)}%`;
  // The boss waits at the end of every land.
  const picture = index === view.steps.length - 1 ? BOSS_PICTURES[view.bossId] : undefined;
  if (picture !== undefined) {
    node.textContent = '';
    node.classList.add('boss');
    node.style.backgroundImage = `url("${picture}")`;
  }
  return node;
}

/** The land the player is in: a road with its steps, and what the next one asks. */
export function pathMap(text: UiText, view: PathView): HTMLElement {
  const panel = el('section', '', 'path-panel');
  const scene = el('div', '', 'path-scene');
  const steps = el('ol', '', 'path-steps');
  steps.append(...view.steps.map((_, index) => stepNode(text, view, index)));
  scene.append(road(), steps);
  const kind = view.steps[view.current]?.kind ?? 'normal';
  const next = el('div', '', 'panel path-next');
  next.append(el('p', text.t('path.step', { step: view.current + 1, name: text.t(`step.${kind}`) }), 'due'), el('p', stepGoal(text, view), 'small'));
  panel.append(el('h3', text.t('path.land', { number: view.landNumber, land: text.t(`land.${view.landId}`) }), 'ribbon'), scene, next);
  return panel;
}
