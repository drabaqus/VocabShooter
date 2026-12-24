import type { Note, Sound } from '../config/sounds';

const ATTACK_S = 0.004;
/** Exponential fades cannot reach zero; this is far below hearing. */
const SILENCE = 0.0001;
const NOISE_S = 0.5;

/** Makes sounds from oscillators and noise, so the game ships no audio files. */
export class SoundSynth {
  private readonly noise: AudioBuffer;

  constructor(private readonly ctx: BaseAudioContext, private readonly output: AudioNode) {
    this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * NOISE_S), ctx.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  play(sound: Sound, at: number, pitch: number): void {
    for (const note of sound.notes) this.playNote(note, at + note.start, pitch);
  }

  private playNote({ wave, from, to = from, length, volume }: Note, at: number, pitch: number): void {
    const end = at + length;
    const fade = this.ctx.createGain();
    fade.gain.setValueAtTime(SILENCE, at);
    fade.gain.linearRampToValueAtTime(volume, at + ATTACK_S);
    fade.gain.exponentialRampToValueAtTime(SILENCE, end);
    fade.connect(this.output);

    const slide = (frequency: AudioParam): void => {
      frequency.setValueAtTime(from * pitch, at);
      frequency.exponentialRampToValueAtTime(to * pitch, end);
    };
    let source: AudioScheduledSourceNode;
    if (wave === 'noise') {
      const buffer = this.ctx.createBufferSource();
      buffer.buffer = this.noise;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      slide(filter.frequency);
      buffer.connect(filter).connect(fade);
      source = buffer;
    } else {
      const oscillator = this.ctx.createOscillator();
      oscillator.type = wave;
      slide(oscillator.frequency);
      oscillator.connect(fade);
      source = oscillator;
    }
    source.start(at);
    source.stop(end);
  }
}
