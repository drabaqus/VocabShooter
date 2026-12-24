export interface VoiceLike {
  readonly lang: string;
  readonly default?: boolean;
}

/** Android writes en_US where the standard says en-US. */
const normalize = (tag: string): string => tag.replace('_', '-').toLowerCase();

/**
 * The voice to use, or null when none speaks the language: a Finnish or Persian voice
 * reading English would teach wrong pronunciation.
 */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], language: string, preferred: readonly string[]): V | null {
  const speaking = (matches: (tag: string) => boolean): V | undefined => {
    const found = voices.filter((voice) => matches(normalize(voice.lang)));
    return found.find((voice) => voice.default === true) ?? found[0];
  };
  for (const accent of preferred) {
    const voice = speaking((tag) => tag === normalize(accent));
    if (voice !== undefined) return voice;
  }
  return speaking((tag) => tag === language || tag.startsWith(`${language}-`)) ?? null;
}
