import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import { button, el } from './dom';

/** How far today's goal is: a ring that fills up, and the numbers beside it. */
export function todayChip(text: UiText, { correctToday, dailyGoal }: ProgressSummary, onTap: () => void): HTMLElement {
  const label = text.t('home.today', { done: correctToday, goal: dailyGoal });
  const chip = button('', 'home-link today', onTap);
  const ring = el('span', '', correctToday >= dailyGoal ? 'ring full' : 'ring');
  ring.style.setProperty('--done', `${Math.min(1, correctToday / Math.max(1, dailyGoal)) * 100}%`);
  chip.setAttribute('aria-label', `${text.t('home.openProfile')}: ${label}`);
  chip.append(ring, el('span', label));
  return chip;
}

/** The middle of the home screen: the road up to the boss with the elephant beside it, and today's goal in the sky. */
export function homeScene(road: HTMLElement, today: HTMLElement, elephant: HTMLElement): HTMLElement {
  const scene = el('div', '', 'home-scene');
  scene.append(road, today, elephant);
  return scene;
}
