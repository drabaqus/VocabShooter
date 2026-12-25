import { SPEECH } from '../config/speech';
import { pickVoice } from './pickVoice';
import type { SpeechService, SpeechStatus } from './SpeechService';

const ERROR_STATUS: Readonly<Record<string, SpeechStatus | undefined>> = {
  'language-unavailable': 'noVoice',
  'voice-unavailable': 'noVoice',
  interrupted: 'stopped',
  canceled: 'stopped',
};

export interface SpeechOptions {
  readonly language: string;
  /** Accents, best first. */
  readonly preferred: readonly string[];
  /** Apple devices need a silent start and list joke voices, so they choose the voice themselves. */
  readonly isApple: boolean;
}

/** Uses the voices of the phone or browser: free, and nothing to download with the game. */
export class WebSpeechService implements SpeechService {
  private last: SpeechStatus = 'ready';
  /** Kept because some browsers drop an utterance nobody refers to, mid-word. */
  private current: SpeechSynthesisUtterance | null = null;
  private hasBegun = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private endCurrent: (() => void) | null = null;

  constructor(private readonly synth: SpeechSynthesis | undefined, private readonly options: SpeechOptions) {}

  say(text: string): Promise<SpeechStatus> {
    const { synth } = this;
    const blocked = this.obstacle();
    if (synth === undefined || blocked !== null) return Promise.resolve(blocked ?? 'unsupported');
    const wasBusy = synth.speaking || synth.pending;
    this.stop();
    this.hasBegun = false;
    return new Promise((resolve) => {
      const finish = (status: SpeechStatus): void => {
        if (status !== 'stopped') this.last = status;
        resolve(status);
      };
      this.endCurrent = () => finish('stopped');
      const speak = (): void => {
        this.timer = setTimeout(() => finish('noResponse'), SPEECH.responseMs);
        try {
          this.current = this.createUtterance(text, synth, finish);
          // A paused engine takes words without ever saying them.
          if (synth.paused) synth.resume();
          synth.speak(this.current);
        } catch {
          finish('unsupported');
        }
      };
      // Phones may swallow a word that comes right after a cancel.
      if (wasBusy) this.timer = setTimeout(speak, SPEECH.afterCancelMs);
      else speak();
    });
  }

  stop(): void {
    clearTimeout(this.timer);
    this.endCurrent?.();
    this.endCurrent = null;
    this.current = null;
    if (this.synth !== undefined && (this.synth.speaking || this.synth.pending)) this.synth.cancel();
  }

  dropWaiting(): void {
    if (this.endCurrent !== null && !this.hasBegun) this.stop();
  }

  status(): SpeechStatus {
    return this.obstacle() ?? this.last;
  }

  /** iPhones only speak on their own after a silent utterance made during a tap; Android can hang on one. */
  unlock(): void {
    if (this.synth === undefined || !this.options.isApple) return;
    const silent = new SpeechSynthesisUtterance(' ');
    silent.volume = 0;
    this.synth.speak(silent);
  }

  private createUtterance(text: string, synth: SpeechSynthesis, finish: (status: SpeechStatus) => void): SpeechSynthesisUtterance {
    const { language, preferred, isApple } = this.options;
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(synth.getVoices(), language, preferred);
    if (voice !== null && !isApple) utterance.voice = voice;
    utterance.lang = voice?.lang.replace('_', '-') ?? preferred[0] ?? language;
    utterance.rate = SPEECH.rate;
    const started = (): void => {
      if (this.current === utterance) {
        clearTimeout(this.timer);
        this.hasBegun = true;
      }
      finish('started');
    };
    utterance.onstart = started;
    // Some browsers skip the start event.
    utterance.onend = started;
    utterance.onerror = ({ error }) => {
      if (this.current === utterance) clearTimeout(this.timer);
      finish(ERROR_STATUS[error] ?? 'noResponse');
    };
    return utterance;
  }

  private obstacle(): SpeechStatus | null {
    if (this.synth === undefined) return 'unsupported';
    const voices = this.synth.getVoices();
    // Phones fill the list late, so an empty one says nothing yet.
    if (voices.length === 0) return null;
    return pickVoice(voices, this.options.language, this.options.preferred) === null ? 'noVoice' : null;
  }
}

export function createWebSpeech(language: string, preferred: readonly string[]): SpeechService {
  // Missing in the browsers built into some chat apps, whatever the DOM types promise.
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : undefined;
  // Every browser on an iPhone is Safari inside and says so here.
  const speech = new WebSpeechService(synth, { language, preferred, isApple: navigator.vendor.startsWith('Apple') });
  // Wakes the speech engine and its voice list, which both take a while.
  speech.status();
  window.addEventListener('click', () => speech.unlock(), { capture: true, once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) speech.stop();
  });
  return speech;
}
