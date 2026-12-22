import { type Sound, type SoundId, sounds } from '@/content/sounds';
import { type Rig, rigOf } from './engine';
import { playHiss, playTone } from './synth';

/** O mesmo som várias vezes no mesmo instante só faria barulho. */
const REPEAT_MS = 45;
const lastPlayed = new Map<string, number>();

export function renderSound(rig: Rig, { tones = [], hisses = [] }: Sound, shift = 1): void {
  for (const tone of tones)
    playTone(rig, { ...tone, from: tone.from * shift, ...(tone.to && { to: tone.to * shift }) });
  for (const hiss of hisses) playHiss(rig, hiss);
}

export function playSound(id: SoundId): void {
  const rig = rigOf('effects');
  const now = performance.now();
  if (!rig || now - (lastPlayed.get(id) ?? Number.NEGATIVE_INFINITY) < REPEAT_MS) return;
  lastPlayed.set(id, now);
  // Um pouco diferente a cada vez, para não cansar.
  renderSound(rig, sounds[id], 0.95 + Math.random() * 0.1);
}

/** Nota de sino, para as flores que cantam. */
export function playBell(hertz: number): void {
  const rig = rigOf('effects');
  if (!rig) return;
  playTone(rig, { wave: 'sine', from: hertz, ms: 1100, gain: 0.42 });
  playTone(rig, { wave: 'sine', from: hertz * 2, ms: 620, gain: 0.16 });
  playTone(rig, { wave: 'sine', from: hertz * 3.01, ms: 300, gain: 0.07 });
}
