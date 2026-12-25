/** How it went, so the player can be told why nothing is heard. */
export type SpeechStatus =
  | 'ready'
  | 'started'
  /** The browser cannot speak at all. */
  | 'unsupported'
  /** The device has no voice for the taught language. */
  | 'noVoice'
  /** The device took the word but did not start in time. */
  | 'noResponse'
  /** Another word or stop() came in between. */
  | 'stopped';

export interface SpeechService {
  /** Says the text now and drops whatever was being said. Never rejects. */
  say(text: string): Promise<SpeechStatus>;
  stop(): void;
  /** Drops a word that has not begun yet; one that is being said may finish. */
  dropWaiting(): void;
  /** The last known state. */
  status(): SpeechStatus;
}
