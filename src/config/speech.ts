/**
 * Accents to try per taught language, best first. English starts with American: the owner's choice.
 */
export const SPEECH_LOCALES: Readonly<Record<string, readonly string[]>> = {
  en: ['en-US', 'en-GB'],
  es: ['es-ES', 'es-MX', 'es-US'],
};

export const SPEECH = {
  /** A little slower than normal talk, so learners hear every sound. */
  rate: 0.9,
  /** Lets the right/wrong sound finish before the word is said. */
  delayMs: 250,
  /** After shorter pauses the next question is already there, so the word is left out. */
  leastPauseMs: 1000,
  afterCancelMs: 80,
  /** Without a sign of life by then, the player is told how to fix it. */
  responseMs: 6000,
} as const;

/** How long no word is asked by ear after the player said that they cannot listen. */
export const LISTEN_PAUSE_MS = 30 * 60_000;

/** Whether words may be asked by ear at all. Order is the order in the settings. */
export const LISTENING_CHOICES = ['on', 'off'] as const;
export type ListeningChoice = (typeof LISTENING_CHOICES)[number];
