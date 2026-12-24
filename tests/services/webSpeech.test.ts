import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pickLocale, WebSpeechService } from '../../src/services/WebSpeechService';

const EN = ['en-GB', 'en-US'];

describe('pickLocale', () => {
  it('prefers the first accent the device has', () => {
    expect(pickLocale(['fi-FI', 'en-US', 'en-GB'], 'en', EN)).toBe('en-GB');
    expect(pickLocale(['fi_FI', 'en_US'], 'en', EN)).toBe('en-US');
  });

  it('takes any accent of the language, but never another language', () => {
    expect(pickLocale(['fi-FI', 'en_AU'], 'en', EN)).toBe('en-AU');
    expect(pickLocale(['fi-FI', 'fa-IR'], 'en', EN)).toBeNull();
  });

  it('asks for the best accent while the voice list is still empty', () => {
    expect(pickLocale([], 'en', EN)).toBe('en-GB');
    expect(pickLocale([], 'es', [])).toBe('es');
  });
});

describe('WebSpeechService', () => {
  class FakeUtterance {
    lang = '';
    rate = 1;
    volume = 1;
    onerror: ((e: { error: string }) => void) | null = null;
    constructor(readonly text: string) {}
  }
  const device = (tags: readonly string[]) => {
    const spoken: FakeUtterance[] = [];
    const synth = { speaking: false, pending: false, getVoices: () => tags.map((lang) => ({ lang })), speak: (u: FakeUtterance) => spoken.push(u), cancel: vi.fn() };
    return { synth, spoken, speech: new WebSpeechService(synth as unknown as SpeechSynthesis, 'en', EN) };
  };
  beforeEach(() => void vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance));
  afterEach(() => void vi.unstubAllGlobals());

  it('says the word in English, not in the language of the phone', () => {
    const { speech, spoken } = device(['fi-FI', 'en-US']);
    speech.say('apple');
    expect(spoken.map(({ text, lang }) => [text, lang])).toEqual([['apple', 'en-US']]);
  });

  it('stays silent without an English voice', () => {
    const { speech, spoken } = device(['fi-FI']);
    speech.say('apple');
    expect(spoken).toHaveLength(0);
    expect(speech.isAvailable()).toBe(false);
  });

  it('cancels only a word that is still being said', () => {
    const { speech, synth } = device(['en-GB']);
    speech.say('apple');
    expect(synth.cancel).not.toHaveBeenCalled();
    synth.speaking = true;
    speech.say('bread');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });

  it('notices when the voice turns out to be missing', () => {
    const { speech, spoken } = device([]);
    expect(speech.isAvailable()).toBe(true);
    speech.say('apple');
    spoken[0]!.onerror?.({ error: 'interrupted' });
    expect(speech.isAvailable()).toBe(true);
    spoken[0]!.onerror?.({ error: 'language-unavailable' });
    expect(speech.isAvailable()).toBe(false);
  });

  it('never throws when the browser cannot speak', () => {
    const speech = new WebSpeechService(undefined, 'en', EN);
    speech.unlock();
    speech.say('apple');
    speech.stop();
    expect(speech.isAvailable()).toBe(false);
  });
});
