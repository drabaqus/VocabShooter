import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SPEECH } from '../../src/config/speech';
import { WebSpeechService } from '../../src/services/WebSpeechService';

class FakeUtterance {
  lang = '';
  voice: { lang: string } | null = null;
  rate = 1;
  volume = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(readonly text: string) {}
}

function device(tags: readonly string[], isApple = false) {
  const spoken: FakeUtterance[] = [];
  const synth = {
    speaking: false, pending: false, paused: false,
    getVoices: () => tags.map((lang) => ({ lang })),
    speak: (u: FakeUtterance) => spoken.push(u),
    cancel: vi.fn(() => { synth.speaking = false; synth.pending = false; }),
    resume: vi.fn(),
  };
  const speech = new WebSpeechService(synth as unknown as SpeechSynthesis, { language: 'en', preferred: ['en-US', 'en-GB'], isApple });
  return { synth, spoken, speech };
}

describe('WebSpeechService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('says the word with an English voice and reports the start', async () => {
    const { speech, spoken } = device(['fi_FI', 'en_US']);
    const result = speech.say('apple');
    expect(spoken[0]).toMatchObject({ text: 'apple', lang: 'en-US', voice: { lang: 'en_US' } });
    spoken[0]!.onstart?.();
    expect(await result).toBe('started');
    expect(speech.status()).toBe('started');
  });

  it('drops a word that has not begun, but lets one finish that has', async () => {
    const late = device(['en-US']);
    const waiting = late.speech.say('apple');
    late.synth.pending = true;
    late.speech.dropWaiting();
    expect(await waiting).toBe('stopped');
    expect(late.synth.cancel).toHaveBeenCalledTimes(1);

    const heard = device(['en-US']);
    void heard.speech.say('apple');
    heard.synth.speaking = true;
    heard.spoken[0]!.onstart?.();
    heard.speech.dropWaiting();
    expect(heard.synth.cancel).not.toHaveBeenCalled();
  });

  it('stays silent without an English voice', async () => {
    const { speech, spoken } = device(['fi-FI']);
    expect(await speech.say('apple')).toBe('noVoice');
    expect(spoken).toHaveLength(0);
  });

  it('asks for the best accent while the voice list is still empty', () => {
    const { speech, spoken } = device([]);
    void speech.say('apple');
    expect(spoken[0]).toMatchObject({ lang: 'en-US', voice: null });
  });

  it('clears a stuck engine first and says the word a moment later', () => {
    const { speech, synth, spoken } = device(['en-US']);
    synth.pending = true;
    void speech.say('apple');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    expect(spoken).toHaveLength(0);
    vi.advanceTimersByTime(SPEECH.afterCancelMs);
    expect(spoken).toHaveLength(1);
  });

  it('wakes a paused engine', () => {
    const { speech, synth } = device(['en-US']);
    synth.paused = true;
    void speech.say('apple');
    expect(synth.resume).toHaveBeenCalled();
  });

  it('only the newest of two quick words is said', async () => {
    const { speech, synth, spoken } = device(['en-US']);
    synth.speaking = true;
    const first = speech.say('apple');
    void speech.say('bread');
    vi.advanceTimersByTime(SPEECH.afterCancelMs);
    expect(await first).toBe('stopped');
    expect(spoken.map(({ text }) => text)).toEqual(['bread']);
  });

  it('tells when the device never starts or has no voice after all', async () => {
    const { speech, spoken } = device([]);
    const silent = speech.say('apple');
    vi.advanceTimersByTime(SPEECH.responseMs);
    expect(await silent).toBe('noResponse');
    const missing = speech.say('apple');
    spoken[1]!.onerror?.({ error: 'language-unavailable' });
    expect(await missing).toBe('noVoice');
  });

  it('starts with a silent utterance on Apple devices only', () => {
    for (const isApple of [true, false]) {
      const { speech, spoken } = device(['en-US'], isApple);
      speech.unlock();
      expect(spoken).toHaveLength(isApple ? 1 : 0);
    }
  });

  it('never throws when the browser cannot speak', async () => {
    const speech = new WebSpeechService(undefined, { language: 'en', preferred: [], isApple: true });
    speech.unlock();
    expect(await speech.say('apple')).toBe('unsupported');
    speech.stop();
  });
});
