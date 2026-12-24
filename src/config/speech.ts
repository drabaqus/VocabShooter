/**
 * Accents to try per taught language, best first. English starts with British because
 * the word packs use British spelling.
 */
export const SPEECH_LOCALES: Readonly<Record<string, readonly string[]>> = {
  en: ['en-GB', 'en-US'],
};

export const SPEECH = {
  /** A little slower than normal talk, so learners hear every sound. */
  rate: 0.9,
  /** Lets the right/wrong sound finish before the word is said. */
  delayMs: 400,
} as const;
