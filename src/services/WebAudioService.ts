import { SOUND_VOLUME, SOUNDS, type Sound } from '../config/sounds';
import type { AudioService } from './AudioService';
import { SoundSynth } from './soundSynth';

const sounds: Readonly<Record<string, Sound | undefined>> = SOUNDS;

/** Plays the sounds of config/sounds.ts. Sound is an extra: whatever goes wrong here, the game goes on. */
export class WebAudioService implements AudioService {
  private ctx: AudioContext | null = null;
  private synth: SoundSynth | null = null;
  private isMuted = false;
  private hasFailed = false;
  private readonly lastPlayed = new Map<string, number>();

  constructor(private readonly createContext: () => AudioContext) {}

  play(soundId: string, pitch = 1): void {
    const sound = sounds[soundId];
    // A sleeping context would save sounds up and play them all at once later.
    if (sound === undefined || this.isMuted || this.synth === null || this.ctx?.state !== 'running') return;
    const now = this.ctx.currentTime;
    if ((now - (this.lastPlayed.get(soundId) ?? -Infinity)) * 1000 < sound.minGapMs) return;
    this.lastPlayed.set(soundId, now);
    try {
      this.synth.play(sound, now, pitch);
    } catch {
      this.hasFailed = true;
      this.synth = null;
    }
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) this.sleep();
    else this.wake();
  }

  /** Browsers only allow sound after a tap, so this must be called from one. */
  wake(): void {
    if (this.isMuted || this.hasFailed) return;
    try {
      if (this.ctx === null) {
        this.ctx = this.createContext();
        const volume = this.ctx.createGain();
        volume.gain.value = SOUND_VOLUME;
        volume.connect(this.ctx.destination);
        this.synth = new SoundSynth(this.ctx, volume);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => undefined);
    } catch {
      this.hasFailed = true;
    }
  }

  /** Lets the phone's sound hardware rest. */
  sleep(): void {
    if (this.ctx?.state === 'running') this.ctx.suspend().catch(() => undefined);
  }
}

export function createWebAudio(): AudioService {
  const audio = new WebAudioService(() => new AudioContext({ latencyHint: 'interactive' }));
  // Every tap, not only the first: phones also stop sound after a call or a locked screen.
  for (const event of ['pointerup', 'click', 'keydown']) window.addEventListener(event, () => audio.wake(), { capture: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? audio.sleep() : audio.wake()));
  return audio;
}
