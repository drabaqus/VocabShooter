import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import { el } from './dom';

export interface MissedWord {
  readonly prompt: string;
  readonly answer: string;
}

function bar(parts: ReadonlyArray<readonly [className: string, value: number]>, total: number): HTMLElement {
  const track = el('div', '', 'bar');
  // The same numbers are written next to every bar.
  track.setAttribute('aria-hidden', 'true');
  for (const [className, value] of parts) {
    const fill = el('span', '', className);
    fill.style.width = `${total > 0 ? Math.min(100, (value / total) * 100) : 0}%`;
    track.append(fill);
  }
  return track;
}

/** Reasons to come back: today's goal, the streak, and how many words really stuck. */
export function progressPanel(text: UiText, p: ProgressSummary): HTMLElement {
  const panel = el('section', '', 'progress');
  const goalDone = p.correctToday >= p.dailyGoal;
  panel.append(
    el('p', p.streak > 0 ? text.t('progress.streak', { days: p.streak }) : text.t('progress.noStreak'), 'streak'),
    el('p', goalDone ? text.t('progress.goalDone') : text.t('progress.goal', { done: p.correctToday, goal: p.dailyGoal })),
    bar([['goal', p.correctToday]], p.dailyGoal),
    el('p', text.t('progress.words', { strong: p.strong, learning: p.learning, total: p.total })),
    bar([['strong', p.strong], ['learning', p.learning]], p.total),
  );
  if (p.due > 0) panel.append(el('p', text.t('progress.due', { due: p.due }), 'due'));
  return panel;
}

/** Words to look at once more right after the game, while the mistake is fresh. */
export function missedWords(text: UiText, words: readonly MissedWord[]): HTMLElement[] {
  if (words.length === 0) return [];
  const list = el('ul', '', 'missed');
  for (const { prompt, answer } of words) {
    const row = el('li');
    const word = el('bdi', prompt);
    row.append(word, el('bdi', answer));
    list.append(row);
  }
  return [el('p', text.t('gameOver.missed'), 'muted'), list];
}
