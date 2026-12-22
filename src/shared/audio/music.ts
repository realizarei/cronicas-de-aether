import { type Song, type SongId, songs } from '@/content/songs';
import { type Rig, rigOf } from './engine';
import { envelope, playHiss, playTone } from './synth';

const AHEAD = 0.3;
const TICK_MS = 80;
const FADE = 0.9;
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C#4" vira hertz. */
export function hertz(note: string): number {
  const [, name = 'A', sharp, octave = '4'] = /^([A-G])(#?)(\d)$/.exec(note) ?? [];
  const semitone = (SEMITONES[name] ?? 9) + (sharp ? 1 : 0) + (Number(octave) - 4) * 12 - 9;
  return 440 * 2 ** (semitone / 12);
}

export const stepSeconds = ({ bpm }: Song) => 30 / bpm;

type Instrument = 'pluck' | 'bell' | 'wood' | 'flute';

function playNote(
  rig: Rig,
  voice: Instrument,
  from: number,
  at: number,
  long: number,
  gain: number,
) {
  if (voice === 'flute') {
    const ms = Math.max(0.25, long * 1.08) * 1000;
    playTone(rig, { wave: 'triangle', from, ms, gain, attack: 0.05 }, at);
    playTone(rig, { wave: 'sine', from: from * 1.003, ms, gain: gain * 0.7, attack: 0.09 }, at);
    return;
  }
  const ms = { pluck: 420, bell: 1300, wood: 190 }[voice];
  playTone(rig, { wave: voice === 'pluck' ? 'triangle' : 'sine', from, ms, gain }, at);
  const second = { pluck: 2, bell: 3.01, wood: 3.9 }[voice];
  playTone(rig, { wave: 'sine', from: from * second, ms: ms * 0.4, gain: gain * 0.28 }, at);
}

/** Acorde longo e macio, no fundo de tudo. */
function playPad(rig: Rig, notes: readonly number[], at: number, long: number, gain: number) {
  const { context } = rig;
  const soft = new BiquadFilterNode(context, { type: 'lowpass', frequency: 900 });
  soft.connect(envelope(rig, at, long * 1.25, gain, long * 0.4));
  for (const note of notes)
    for (const drift of [0.997, 1.003]) {
      const osc = new OscillatorNode(context, { type: 'sawtooth', frequency: note * drift });
      const share = new GainNode(context, { gain: 0.5 / notes.length });
      osc.connect(share).connect(soft);
      osc.start(at);
      osc.stop(at + long * 1.3);
    }
}

/** Toca tudo o que começa num passo da música. */
export function renderStep(rig: Rig, song: Song, step: number, at: number): void {
  const seconds = stepSeconds(song);
  const beat = step % song.bar;
  const chord = (song.chords[Math.floor(step / song.bar) % song.chords.length] ?? '')
    .split(' ')
    .map(hertz);
  const root = chord[0] ?? 110;
  if (beat === 0 && song.pad) playPad(rig, chord, at, seconds * song.bar, song.pad);

  const low = song.bass?.pattern[beat];
  if (song.bass && low && low !== '.') {
    const from = (root > 130 ? root / 2 : root) * (low === 'f' ? 1.498 : 1);
    playTone(rig, { wave: 'triangle', from, ms: 380, gain: song.bass.gain }, at);
  }
  const place = song.arp?.pattern[beat];
  if (song.arp && place && place !== '.') {
    const note = (chord[Number(place) % chord.length] ?? root) * 2 ** song.arp.octave;
    playNote(rig, song.arp.voice, note, at, seconds, song.arp.gain);
  }
  if (song.melody) {
    const notes = melodyOf(song.melody.notes);
    const now = step % notes.length;
    const note = notes[now];
    if (note && note !== '-' && note !== '.') {
      let held = 1;
      while (notes[now + held] === '-') held += 1;
      playNote(rig, song.melody.voice, hertz(note), at, held * seconds, song.melody.gain);
    }
  }
  const { kick, snare, hat } = song.drums ?? {};
  if (kick?.[beat] === 'x')
    playTone(rig, { wave: 'sine', from: 130, to: 42, ms: 170, gain: 0.5 }, at);
  if (snare?.[beat] === 'x') playHiss(rig, { from: 1900, to: 900, ms: 130, gain: 0.26 }, at);
  if (hat?.[beat] === 'x')
    playHiss(rig, { from: 7000, to: 6000, ms: 40, gain: 0.1, filter: 'highpass' }, at);
}

const melodies = new Map<string, string[]>();
function melodyOf(text: string): string[] {
  const known = melodies.get(text) ?? text.split(' ');
  melodies.set(text, known);
  return known;
}

let sceneSong: SongId | undefined;
let bossSong: SongId | undefined;
let playing: { id: SongId; rig: Rig; fade: GainNode; step: number; next: number } | undefined;

export function setSceneSong(id: SongId | undefined): void {
  sceneSong = id;
}
/** Enquanto houver luta, a música dela vale no lugar da do lugar. */
export function setBossSong(id: SongId | undefined): void {
  bossSong = id;
}

/** Mantém a música certa tocando. Chame uma vez, ao abrir o jogo. */
export function startMusic(): void {
  setInterval(() => {
    const bus = rigOf('music');
    if (!bus) return;
    const wanted = bossSong ?? sceneSong;
    if (playing?.id !== wanted) change(bus, wanted);
    if (!playing) return;
    const { currentTime } = bus.context;
    const song = songs[playing.id];
    // Depois de um travamento, segue do ponto atual em vez de tocar o atraso de uma vez.
    if (playing.next < currentTime) playing.next = currentTime + 0.05;
    while (playing.next < currentTime + AHEAD) {
      renderStep(playing.rig, song, playing.step, playing.next);
      playing.step += 1;
      playing.next += stepSeconds(song);
    }
  }, TICK_MS);
}

function change({ context, output }: Rig, id: SongId | undefined): void {
  const { currentTime } = context;
  if (playing) {
    const { fade } = playing;
    fade.gain.setTargetAtTime(0, currentTime, FADE / 3);
    setTimeout(() => fade.disconnect(), FADE * 2000);
  }
  playing = undefined;
  if (!id) return;
  const fade = new GainNode(context, { gain: 0 });
  fade.gain.setTargetAtTime(1, currentTime, FADE / 3);
  fade.connect(output);
  playing = { id, fade, rig: { context, output: fade }, step: 0, next: currentTime + 0.12 };
}
