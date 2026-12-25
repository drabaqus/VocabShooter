import type { UiText } from '../core/text';
import { el } from './dom';

export interface Feedback {
  readonly email: string;
  /** Opens a letter that already holds the questions. */
  link(): string;
}

/** Asks what the player thinks. The address is there too, for devices without a mail app. */
export function feedbackPanel(text: UiText, feedback: Feedback): HTMLElement {
  const panel = el('section', '', 'panel');
  const letter = Object.assign(document.createElement('a'), { href: feedback.link(), textContent: text.t('feedback.write') });
  const address = el('p', feedback.email, 'muted small address');
  address.dir = 'ltr';
  panel.append(el('h3', text.t('feedback.title')), el('p', text.t('feedback.about')), letter, address);
  return panel;
}
