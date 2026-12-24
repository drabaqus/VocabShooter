import { describe, expect, it, vi } from 'vitest';
import { SOUNDS, type Sound } from '../../src/config/sounds';
import { WebAudioService } from '../../src/services/WebAudioService';

/** Just enough of an AudioContext to count started notes. */
function fakeContext() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
  const started: number[] = [];
  const node = () => {
    const n = { gain: param(), frequency: param(), type: '', buffer: null, connect: (to: unknown) => to, start: (at: number) => started.push(at), stop: vi.fn() };
    return n;
  };
  const ctx = {
    state: 'suspended', currentTime: 1, sampleRate: 100, destination: {},
    createGain: node, createOscillator: node, createBufferSource: node, createBiquadFilter: node,
    createBuffer: () => ({ getChannelData: () => new Float32Array(4) }),
    resume: () => { ctx.state = 'running'; return Promise.resolve(); },
    suspend: () => { ctx.state = 'suspended'; return Promise.resolve(); },
  };
  return { ctx, started, audio: new WebAudioService(() => ctx as unknown as AudioContext) };
}

describe('WebAudioService', () => {
  it('is silent before the first tap, then plays every note', () => {
    const { audio, started } = fakeContext();
    audio.play('correct');
    expect(started).toHaveLength(0);
    audio.wake();
    audio.play('correct');
    expect(started).toHaveLength(SOUNDS.correct.notes.length);
    audio.play('unknown');
    expect(started).toHaveLength(SOUNDS.correct.notes.length);
  });

  it('drops repeats that come too fast', () => {
    const { audio, ctx, started } = fakeContext();
    audio.wake();
    audio.play('hit');
    ctx.currentTime += 0.01;
    audio.play('hit');
    expect(started).toHaveLength(1);
    ctx.currentTime += 0.2;
    audio.play('hit');
    expect(started).toHaveLength(2);
  });

  it('stays silent while muted, even after taps', () => {
    const { audio, started } = fakeContext();
    audio.wake();
    audio.setMuted(true);
    audio.wake();
    audio.play('hit');
    expect(started).toHaveLength(0);
    audio.setMuted(false);
    audio.play('hit');
    expect(started).toHaveLength(1);
  });

  it('never throws when the browser has no sound', () => {
    const create = vi.fn(() => { throw new Error('no audio'); });
    const audio = new WebAudioService(create);
    audio.wake();
    audio.wake();
    audio.play('hit');
    expect(create).toHaveBeenCalledTimes(1);
  });
});

it('sounds have values the synthesizer can play', () => {
  for (const { notes, minGapMs } of Object.values<Sound>(SOUNDS)) {
    expect(minGapMs).toBeGreaterThan(0);
    for (const n of notes) {
      expect(Math.min(n.from, n.to ?? n.from, n.length, n.volume)).toBeGreaterThan(0);
      expect(n.volume).toBeLessThanOrEqual(0.4);
    }
  }
});
