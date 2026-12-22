import type { Hiss, Tone } from '@/core/audio/types';
import type { Rig } from './engine';

const SILENCE = 0.0001;
const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseOf(context: BaseAudioContext): AudioBuffer {
  const known = noises.get(context);
  if (known) return known;
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noises.set(context, buffer);
  return buffer;
}

/** Sobe rápido e some, sem estalo. */
export function envelope(
  { context, output }: Rig,
  at: number,
  seconds: number,
  gain: number,
  attack = 0.005,
): GainNode {
  const node = new GainNode(context, { gain: 0 });
  node.gain.setValueAtTime(SILENCE, at);
  node.gain.linearRampToValueAtTime(gain, at + Math.min(attack, seconds / 2));
  node.gain.exponentialRampToValueAtTime(SILENCE, at + seconds);
  node.connect(output);
  return node;
}

export function playTone(rig: Rig, tone: Tone, at = rig.context.currentTime): void {
  const start = at + (tone.delay ?? 0) / 1000;
  const seconds = tone.ms / 1000;
  const osc = new OscillatorNode(rig.context, { type: tone.wave, frequency: tone.from });
  osc.frequency.setValueAtTime(tone.from, start);
  if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, start + seconds);
  osc.connect(envelope(rig, start, seconds, tone.gain, tone.attack));
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playHiss(rig: Rig, hiss: Hiss, at = rig.context.currentTime): void {
  const start = at + (hiss.delay ?? 0) / 1000;
  const seconds = hiss.ms / 1000;
  const source = new AudioBufferSourceNode(rig.context, {
    buffer: noiseOf(rig.context),
    loop: true,
  });
  const filter = new BiquadFilterNode(rig.context, {
    type: hiss.filter ?? 'bandpass',
    frequency: hiss.from,
    Q: hiss.q ?? 0.8,
  });
  filter.frequency.setValueAtTime(hiss.from, start);
  filter.frequency.exponentialRampToValueAtTime(hiss.to, start + seconds);
  source.connect(filter).connect(envelope(rig, start, seconds, hiss.gain, hiss.attack));
  source.start(start, Math.random() * 0.8);
  source.stop(start + seconds + 0.02);
}
