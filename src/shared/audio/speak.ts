import { SILENT, type Voice, voices } from '@/content/voices';
import { type Rig, rigOf } from './engine';
import { envelope, playHiss } from './synth';

/** As duas ressonâncias da boca que fazem cada vogal soar como ela mesma. */
const VOWELS: Record<string, readonly [number, number]> = {
  a: [780, 1250],
  e: [480, 1900],
  i: [310, 2300],
  o: [480, 900],
  u: [330, 720],
};
const SYLLABLE = 0.085;
const GAP_MS = 62;
let lastAt = 0;

export const plainLetter = (letter: string) => letter.normalize('NFD').charAt(0).toLowerCase();

/** Voz de quem não está na lista: sempre a mesma para o mesmo nome. */
export function voiceOf(speaker: string): Voice | undefined {
  if (SILENT.includes(speaker)) return undefined;
  const known = voices[speaker];
  if (known) return known;
  let seed = 7;
  for (const letter of speaker) seed = (seed * 31 + letter.charCodeAt(0)) % 997;
  return { pitch: 110 + (seed % 150), mouth: 0.92 + (seed % 23) / 100, rough: (seed % 4) / 10 };
}

/** Uma sílaba: a corda vocal passa por dois filtros em forma de vogal. */
export function renderSyllable(
  rig: Rig,
  { pitch, mouth, rough = 0 }: Voice,
  vowel: string,
  bend: number,
  at = rig.context.currentTime,
): void {
  const { context } = rig;
  const cords = new OscillatorNode(context, { type: 'sawtooth', frequency: pitch * bend });
  cords.frequency.setValueAtTime(pitch * bend * 1.04, at);
  cords.frequency.linearRampToValueAtTime(pitch * bend * 0.96, at + SYLLABLE);
  (VOWELS[vowel] ?? [500, 1500]).forEach((frequency, i) => {
    const shape = new BiquadFilterNode(context, {
      type: 'bandpass',
      frequency: frequency * mouth,
      Q: 6,
    });
    cords.connect(shape).connect(envelope(rig, at, SYLLABLE, i ? 0.55 : 1, 0.012));
  });
  cords.start(at);
  cords.stop(at + SYLLABLE + 0.02);
  if (rough) playHiss(rig, { from: 1400 * mouth, to: 900 * mouth, ms: 60, gain: rough * 0.14 }, at);
}

/** Solta a voz de quem fala enquanto a letra `index` aparece. */
export function speakLetter(speaker: string, text: string, index: number): void {
  const letter = plainLetter(text[index] ?? ' ');
  if (!VOWELS[letter]) return;
  const now = performance.now();
  const rig = rigOf('voices');
  const voice = voiceOf(speaker);
  if (!rig || !voice || now - lastAt < GAP_MS) return;
  lastAt = now;
  // A voz sobe no fim das perguntas e balança um pouco no resto.
  const sentence = text.slice(index).search(/[.!?]/);
  const asking = text[index + sentence] === '?' && sentence < 12;
  const sway = 1 + Math.sin(index * 1.7) * 0.07;
  renderSyllable(rig, voice, letter, sway * (asking ? 1.3 - sentence * 0.02 : 1));
}
