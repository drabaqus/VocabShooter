import { SPEECH } from '../config/speech';
import type { SpeechService } from './SpeechService';

const NO_VOICE_ERRORS: readonly string[] = ['language-unavailable', 'voice-unavailable'];

/** Android writes en_GB where the standard says en-GB. */
const normalize = (tag: string): string => tag.replace('_', '-').toLowerCase();

/**
 * The accent to ask for, or null when the device lists voices but none for the language:
 * a Finnish or Persian voice reading English would teach wrong pronunciation.
 */
export function pickLocale(voiceTags: readonly string[], language: string, preferred: readonly string[]): string | null {
  const wanted = preferred.length > 0 ? preferred : [language];
  // Some phones fill the list late; asking for the language is then the best guess.
  if (voiceTags.length === 0) return wanted[0] ?? language;
  const tags = voiceTags.map(normalize);
  const exact = wanted.find((tag) => tags.includes(normalize(tag)));
  if (exact !== undefined) return exact;
  const index = tags.findIndex((tag) => tag === language || tag.startsWith(`${language}-`));
  return index < 0 ? null : (voiceTags[index] ?? null)?.replace('_', '-') ?? null;
}

/** Uses the voices of the phone or browser: free, and nothing to download with the game. */
export class WebSpeechService implements SpeechService {
  private hasFailed = false;
  private isUnlocked = false;
  /** Kept because some browsers drop an utterance nobody refers to, mid-word. */
  private current: SpeechSynthesisUtterance | null = null;

  constructor(
    private readonly synth: SpeechSynthesis | undefined,
    private readonly language: string,
    private readonly preferred: readonly string[],
  ) {}

  say(text: string): void {
    const locale = this.locale();
    if (this.synth === undefined || locale === null) return;
    try {
      this.stop();
      const utterance = new SpeechSynthesisUtterance(text);
      // Only the language is set: the device then uses the voice its owner chose for it.
      utterance.lang = locale;
      utterance.rate = SPEECH.rate;
      utterance.onstart = () => (this.hasFailed = false);
      utterance.onerror = ({ error }) => {
        if (NO_VOICE_ERRORS.includes(error)) this.hasFailed = true;
      };
      this.current = utterance;
      this.synth.speak(utterance);
    } catch {
      this.hasFailed = true;
    }
  }

  stop(): void {
    // Cancelling while silent makes some Android phones swallow the next word.
    if (this.synth !== undefined && this.current !== null && (this.synth.speaking || this.synth.pending)) this.synth.cancel();
    this.current = null;
  }

  isAvailable(): boolean {
    return this.synth !== undefined && !this.hasFailed && this.locale() !== null;
  }

  /** iPhones only speak on their own after a first, silent utterance made during a tap. */
  unlock(): void {
    if (this.isUnlocked || this.synth === undefined) return;
    this.isUnlocked = true;
    try {
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      this.synth.speak(silent);
    } catch {
      this.hasFailed = true;
    }
  }

  private locale(): string | null {
    return pickLocale(this.synth?.getVoices().map((voice) => voice.lang) ?? [], this.language, this.preferred);
  }
}

export function createWebSpeech(language: string, preferred: readonly string[]): SpeechService {
  // Missing in some in-app browsers, whatever the DOM types promise.
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : undefined;
  const speech = new WebSpeechService(synth, language, preferred);
  // Starts loading the voice list, which arrives later.
  speech.isAvailable();
  window.addEventListener('click', () => speech.unlock(), { capture: true, once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) speech.stop();
  });
  return speech;
}
