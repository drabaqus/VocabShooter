/** Sound ids are data (config), so new sounds need no new methods. */
export interface AudioService {
  play(soundId: string): void;
  setMuted(muted: boolean): void;
}

/** Silent implementation for the MVP; sound/voice is a later feature. */
export class NoopAudioService implements AudioService {
  play(): void {}
  setMuted(): void {}
}
