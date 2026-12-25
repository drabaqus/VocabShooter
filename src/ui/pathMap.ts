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

/** The road in percent of its scene. It starts below the lower edge, at the start button, and ends at the boss. */
const ROAD = { start: 107, end: 27, middle: 50, swing: 31, turns: 2.5, halfWidth: 8.6, edge: 0.9, points: 72, dots: 44 } as const;
/** What is far away is smaller, by these shares at the end of the road. */
const FAR = { road: 0.66, swing: 0.6, step: 0.42 } as const;
/** How fast the road rises: the near part takes more of the picture. */
const RISE = 1.55;
/** Where on the road the first step is and the last one before the boss. */
const STEPS = { first: 0.14, last: 0.81 } as const;
const SVG = 'http://www.w3.org/2000/svg';

const roadX = (t: number): number => ROAD.middle + ROAD.swing * (1 - FAR.swing * t) * Math.sin(ROAD.turns * Math.PI * t);
const roadY = (t: number): number => ROAD.end + (ROAD.start - ROAD.end) * (1 - t) ** RISE;

function shape<K extends 'svg' | 'polygon' | 'circle'>(name: K, attributes: Readonly<Record<string, string | number>>): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** The outline of the road, which gets narrower on its way up. */
function roadOutline(extra: number): string {
  const right: string[] = [];
  const left: string[] = [];
  for (let i = 0; i < ROAD.points; i++) {
    const t = i / ROAD.points;
    const ahead = (i + 1) / ROAD.points;
    const [dx, dy] = [roadX(ahead) - roadX(t), roadY(ahead) - roadY(t)];
    const half = (ROAD.halfWidth * (1 - FAR.road * t) + extra) / Math.hypot(dx, dy);
    right.push(`${roadX(t) - dy * half},${roadY(t) + dx * half}`);
    left.unshift(`${roadX(t) + dy * half},${roadY(t) - dx * half}`);
  }
  return [...right, ...left].join(' ');
}

function road(): SVGElement {
  const picture = shape('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  picture.append(shape('polygon', { class: 'road-edge', points: roadOutline(ROAD.edge) }), shape('polygon', { class: 'road', points: roadOutline(0) }));
  for (let i = 1; i < ROAD.dots; i++) {
    const t = i / ROAD.dots;
    picture.append(shape('circle', { class: 'road-dot', cx: roadX(t), cy: roadY(t), r: 0.7 * (1 - FAR.road * t) }));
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
  const last = view.steps.length - 1;
  const along = index === last ? 1 : STEPS.first + ((STEPS.last - STEPS.first) * index) / Math.max(1, last - 1);
  node.style.left = `${roadX(along)}%`;
  node.style.top = `${roadY(along)}%`;
  node.style.setProperty('--near', String(1 - FAR.step * along));
  // The boss waits at the end of every land.
  const picture = index === last ? BOSS_PICTURES[view.bossId] : undefined;
  if (picture !== undefined) {
    node.textContent = '';
    node.classList.add('boss');
    node.style.backgroundImage = `url("${picture}")`;
  }
  return node;
}

/** The step to play next, as in "Step 4: word hunt". */
export const stepName = (text: UiText, { steps, current }: PathView): string =>
  text.t('path.step', { step: current + 1, name: text.t(`step.${steps[current]?.kind ?? 'normal'}`) });

/** The land the player is in: a road with its steps that leads up to the boss. */
export function pathMap(text: UiText, view: PathView): HTMLElement {
  const panel = el('section', '', 'path-panel');
  const scene = el('div', '', 'path-scene');
  const steps = el('ol', '', 'path-steps');
  steps.append(...view.steps.map((_, index) => stepNode(text, view, index)));
  scene.append(road(), steps);
  panel.append(el('h3', text.t('path.land', { number: view.landNumber, land: text.t(`land.${view.landId}`) }), 'ribbon'), scene);
  return panel;
}
