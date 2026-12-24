import type { UiText } from '../core/text';
import type { ProgressSummary } from '../services/ProgressService';
import { bar, el } from './dom';
import { listenButton, type SayWord } from './listenButton';

export interface MissedWord {
  readonly prompt: string;
  readonly answer: string;
  readonly spoken: string;
}

/** Today's reason to play: the streak and the daily goal. */
export function dailyPanel(text: UiText, p: ProgressSummary): HTMLElement {
  const panel = el('section', '', 'panel');
  const goalDone = p.correctToday >= p.dailyGoal;
  panel.append(
    el('p', p.streak > 0 ? text.t('progress.streak', { days: p.streak }) : text.t('progress.noStreak'), 'streak'),
    el('p', goalDone ? text.t('progress.goalDone') : text.t('progress.goal', { done: p.correctToday, goal: p.dailyGoal })),
    bar([['goal', p.correctToday]], p.dailyGoal),
  );
  if (p.shieldsInUse > 0) panel.append(el('p', text.t('progress.shieldUsed'), 'due'));
  else if (p.shields > 0) panel.append(el('p', text.t('progress.shields', { count: p.shields }), 'small'));
  return panel;
}

export function wordsBar(p: ProgressSummary): HTMLElement {
  return bar([['strong', p.strong], ['learning', p.learning], ['mistake', p.mistakes]], p.total);
}

/** How well the words of a level have stuck. */
export function wordsPanel(text: UiText, p: ProgressSummary): HTMLElement {
  const panel = el('section', '', 'panel');
  const { strong, learning, mistakes, total, due } = p;
  panel.append(el('p', text.t('progress.words', { strong, learning, mistakes, total })), wordsBar(p));
  if (due > 0) panel.append(el('p', text.t('progress.due', { due }), 'due'));
  return panel;
}

/** Words that became strong in this round. */
export function bloomedWords(text: UiText, prompts: readonly string[]): HTMLElement[] {
  if (prompts.length === 0) return [];
  const line = el('p', text.t('gameOver.bloomed'), 'due');
  for (const prompt of prompts) line.append(' ', el('bdi', prompt, 'bloom'));
  return [line];
}

/** Words to look at once more right after the game, while the mistake is fresh. */
export function missedWords(text: UiText, words: readonly MissedWord[], say: SayWord): HTMLElement[] {
  if (words.length === 0) return [];
  const list = el('ul', '', 'words');
  for (const word of words) {
    const row = el('li');
    row.append(listenButton(text, word, say), el('bdi', word.answer));
    list.append(row);
  }
  return [el('p', text.t('gameOver.missed'), 'muted'), list];
}
