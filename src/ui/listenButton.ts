import type { UiText } from '../core/text';
import { button, el } from './dom';

export type SayWord = (spoken: string) => void;

/** A word that says itself when tapped. */
export function listenButton(text: UiText, word: { readonly prompt: string; readonly spoken: string }, say: SayWord): HTMLButtonElement {
  const node = button('', 'listen', () => say(word.spoken));
  const icon = el('span', '🔊');
  icon.setAttribute('aria-hidden', 'true');
  node.append(icon, el('bdi', word.prompt));
  node.title = text.t('speech.listen');
  return node;
}
