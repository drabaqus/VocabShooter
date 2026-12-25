import type { UiText } from '../core/text';
import { button, el } from './dom';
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
const roadY = (t: number): number => 70 - 54 * t;
const ROAD_POINTS = 60;
/** The first step is a little way up the road, where the elephant does not hide it. */
const FIRST_STEP = 0.19;
/** Pixels at the elephant and at the boss: what is far away looks narrow. */
const ROAD_WIDTH = { near: 38, far: 20, edge: 5 };
const SVG = 'http://www.w3.org/2000/svg';

function road(): SVGElement {
  const picture = document.createElementNS(SVG, 'svg');
  picture.setAttribute('viewBox', '0 0 100 100');
  picture.setAttribute('preserveAspectRatio', 'none');
  picture.setAttribute('aria-hidden', 'true');
  for (const name of ['road-shadow', 'road']) {
    for (let i = 0; i < ROAD_POINTS; i++) {
      const [from, to] = [i / ROAD_POINTS, (i + 1) / ROAD_POINTS];
      const line = document.createElementNS(SVG, 'path');
      line.setAttribute('d', `M${roadX(from)} ${roadY(from)}L${roadX(to)} ${roadY(to)}`);
      line.setAttribute('class', name);
      const width = ROAD_WIDTH.near + (ROAD_WIDTH.far - ROAD_WIDTH.near) * from + (name === 'road' ? 0 : ROAD_WIDTH.edge);
      line.style.strokeWidth = `${width}px`;
      picture.append(line);
    }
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
  const along = FIRST_STEP + ((1 - FIRST_STEP) * index) / Math.max(1, view.steps.length - 1);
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

/** What the next step asks, and the button that starts it. */
export function nextStep(text: UiText, view: PathView, onPlay: () => void): HTMLElement {
  const kind = view.steps[view.current]?.kind ?? 'normal';
  const node = el('div', '', 'panel path-next');
  const words = el('div');
  words.append(el('p', text.t('path.step', { step: view.current + 1, name: text.t(`step.${kind}`) }), 'due'), el('p', stepGoal(text, view), 'small'));
  const play = button('', 'play', onPlay);
  play.setAttribute('aria-label', text.t('menu.play'));
  node.append(words, play);
  return node;
}

/** The land the player is in: a road with its steps. */
export function pathMap(text: UiText, view: PathView): HTMLElement {
  const panel = el('section', '', 'path-panel');
  const scene = el('div', '', 'path-scene');
  const steps = el('ol', '', 'path-steps');
  steps.append(...view.steps.map((_, index) => stepNode(text, view, index)));
  scene.append(road(), steps);
  panel.append(el('h3', text.t('path.land', { number: view.landNumber, land: text.t(`land.${view.landId}`) }), 'ribbon'), scene);
  return panel;
}
