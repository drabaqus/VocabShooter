import type { UiText } from '../core/text';
import type { SpeechStatus } from '../services/SpeechService';
import { button, el } from './dom';

export interface VoiceTest {
  status(): SpeechStatus;
  /** Says a sample word. */
  run(): Promise<SpeechStatus>;
}

/** Lets the player hear a word, and tells what to do when nothing is heard. */
export function voiceTest(text: UiText, voice: VoiceTest): HTMLElement[] {
  const result = el('p', '', 'muted small');
  result.setAttribute('role', 'status');
  const show = (status: SpeechStatus): void => {
    result.textContent = status === 'ready' || status === 'stopped' ? '' : text.t(`speech.${status}`);
  };
  const initial = voice.status();
  if (initial !== 'started') show(initial);
  const test = button(text.t('speech.test'), 'secondary', () => {
    result.textContent = text.t('speech.waiting');
    void voice.run().then(show);
  });
  return [test, result];
}
