/** Sound ids are data (config), so new sounds need no new methods. */
export interface AudioService {
  /** Pitch 1 is the sound as designed, 2 an octave higher. */
  play(soundId: string, pitch?: number): void;
  setMuted(muted: boolean): void;
}

/** Silent implementation, for places without sound. */
export class NoopAudioService implements AudioService {
  play(): void {}
  setMuted(): void {}
}
