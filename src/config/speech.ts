/**
 * Accents to try per taught language, best first. English starts with American: the owner's choice.
 */
export const SPEECH_LOCALES: Readonly<Record<string, readonly string[]>> = {
  en: ['en-US', 'en-GB'],
};

export const SPEECH = {
  /** A little slower than normal talk, so learners hear every sound. */
  rate: 0.9,
  /** Lets the right/wrong sound finish before the word is said. */
  delayMs: 400,
  afterCancelMs: 80,
  /** Without a sign of life by then, the player is told how to fix it. */
  responseMs: 6000,
} as const;
