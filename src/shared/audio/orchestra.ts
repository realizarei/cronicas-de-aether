import type { Part, Score } from '@/content/scores/types';
import { type Instrument, instruments, makeRoom, type Voice } from '@/core/audio/instruments';
import { hertz } from '@/core/audio/pitch';
import type { Rig } from './engine';
import { sampleOf } from './samples';

const ROOM_SECONDS = 3;
/** Ninguém toca igual a um relógio: cada nota sai um tiquinho antes ou depois. */
const LOOSE_SECONDS = 0.009;

interface Note {
  part: Part;
  hz: number;
  /** Segundos em que a nota fica presa. */
  long: number;
  gain: number;
}

export const stepSeconds = ({ bpm }: Pick<Score, 'bpm'>) => 30 / bpm;

const splits = new Map<string, string[]>();
function split(text: string, by: string): string[] {
  const known = splits.get(text) ?? text.split(by);
  splits.set(text, known);
  return known;
}

/** Em que seção e em que passo dela a música está. */
export function placeAt(score: Score, step: number) {
  const parts = [...score.form].map((name) => {
    const section = score.sections[name];
    if (!section) throw new Error(`Seção ${name} não existe`);
    return { section, steps: split(section.chords, ' | ').length * score.bar };
  });
  const total = parts.reduce((sum, { steps }) => sum + steps, 0);
  let left = step % total;
  for (const { section, steps } of parts) {
    if (left < steps) return { section, step: left, total };
    left -= steps;
  }
  throw new Error('Música sem seções');
}

/** Todas as notas que começam neste passo. */
export function notesAt(score: Score, at: number, heat: number | 'all'): Note[] {
  const { section, step } = placeAt(score, at);
  const beat = step % score.bar;
  const bars = split(section.chords, ' | ');
  const chord = split(bars[Math.floor(step / score.bar)] ?? 'A3', ' ').map(hertz);
  const root = chord[0] ?? 110;
  const seconds = stepSeconds(score);
  const notes: Note[] = [];
  for (const part of section.parts) {
    if (heat !== 'all' && ((part.heat ?? 0) > heat || (part.until ?? 9) < heat)) continue;
    const shift = 2 ** (part.octave ?? 0);
    // O primeiro tempo pesa mais que os outros.
    const accent = beat === 0 ? 1.08 : beat % 2 ? 0.86 : 0.96;
    const add = (hz: number, steps: number, gain = part.gain * accent) =>
      notes.push({ part, hz: hz * shift, long: steps * seconds, gain });
    if (part.hits) {
      const hit = part.hits[step % part.hits.length];
      if (hit === 'X' || hit === 'x') add(110, 1, part.gain * (hit === 'X' ? 1 : 0.55));
    } else if (part.hold) {
      if (beat !== 0) continue;
      const kept = part.hold === true ? chord : part.hold.map((i) => chord[i] ?? root);
      for (const hz of kept) add(hz, score.bar, part.gain / Math.sqrt(kept.length));
    } else {
      const line = part.tune ? split(part.tune, ' ') : split(part.pattern ?? '.', '');
      const now = step % line.length;
      const name = line[now];
      if (!name || name === '.' || name === '-') continue;
      let held = 1;
      while (line[now + held] === '-') held += 1;
      if (part.tune) add(hertz(name), held);
      else {
        // Um baixo contínuo dura até a próxima nota do desenho.
        const { isHeld }: Instrument = instruments[part.voice];
        if (isHeld) while (now + held < line.length && line[now + held] === '.') held += 1;
        const hz =
          name === 'r' ? root : name === 'f' ? root * 1.498 : chord[Number(name) % chord.length];
        add(hz ?? root, held);
      }
    }
  }
  return notes;
}

/** Cada nota que a música usa, na ordem em que aparece, e se é da primeira seção. */
function needsOf(score: Score): { voice: Voice; hz: number; isFirst: boolean }[] {
  const known = needs.get(score);
  if (known) return known;
  const list = new Map<string, { voice: Voice; hz: number; isFirst: boolean }>();
  const { total, section } = placeAt(score, 0);
  const opening = split(section.chords, ' | ').length * score.bar;
  for (let step = 0; step < total; step++)
    for (const { part, hz } of notesAt(score, step, 'all')) {
      const id = `${part.voice} ${Math.round(hz)}`;
      if (!list.has(id)) list.set(id, { voice: part.voice, hz, isFirst: step < opening });
    }
  const all = [...list.values()];
  needs.set(score, all);
  return all;
}
const needs = new WeakMap<Score, { voice: Voice; hz: number; isFirst: boolean }[]>();

/** Pede tudo o que a música vai usar. Verdadeiro quando já dá para tocar a primeira seção. */
export function isReady(score: Score): boolean {
  let isDone = true;
  for (const { voice, hz, isFirst } of needsOf(score))
    if (!sampleOf(voice, hz) && isFirst) isDone = false;
  return isDone;
}

const rooms = new WeakMap<BaseAudioContext, AudioBuffer>();
function roomOf(context: BaseAudioContext): AudioBuffer {
  const known = rooms.get(context);
  if (known) return known;
  const { sampleRate } = context;
  const room = context.createBuffer(2, sampleRate * ROOM_SECONDS, sampleRate);
  for (const side of [0, 1]) room.copyToChannel(makeRoom(sampleRate, ROOM_SECONDS, side), side);
  rooms.set(context, room);
  return room;
}

/** Uma música no palco: o volume dela, o eco e a mesa com um canal para cada instrumento. */
export class Orchestra {
  private readonly fade: GainNode;
  private readonly cover: BiquadFilterNode;
  private readonly echo: GainNode;
  private readonly hall: ConvolverNode;
  private readonly strips = new Map<Part, GainNode>();

  constructor(
    private readonly rig: Rig,
    readonly score: Score,
  ) {
    const { context, output } = rig;
    this.cover = new BiquadFilterNode(context, { type: 'lowpass', frequency: 19000, Q: 0.3 });
    // Menos ronco e mais brilho: em caixinha de celular, o grave só atrapalha.
    const floor = new BiquadFilterNode(context, { type: 'lowshelf', frequency: 130, gain: -3 });
    const shine = new BiquadFilterNode(context, { type: 'highshelf', frequency: 1900, gain: 7 });
    this.cover.connect(floor).connect(shine).connect(output);
    this.fade = new GainNode(context, { gain: 0 });
    this.fade.connect(this.cover);
    this.hall = new ConvolverNode(context, { buffer: roomOf(context) });
    this.echo = new GainNode(context, { gain: 0 });
    this.echo.connect(this.hall).connect(this.cover);
  }

  /** Aparece ou some em `seconds`. O eco que já está no ar continua sozinho. */
  fadeTo(gain: number, seconds: number): void {
    const { currentTime } = this.rig.context;
    this.fade.gain.setTargetAtTime(gain, currentTime, seconds / 3);
    this.echo.gain.setTargetAtTime(gain, currentTime, seconds / 3);
  }

  /** Como se viesse do outro lado de uma parede. */
  muffle(isMuffled: boolean): void {
    this.cover.frequency.setTargetAtTime(
      isMuffled ? 340 : 19000,
      this.rig.context.currentTime,
      isMuffled ? 0.15 : 0.4,
    );
  }

  close(): void {
    this.cover.disconnect();
  }

  play(step: number, at: number, heat: number): void {
    for (const note of notesAt(this.score, step, heat)) this.sound(note, at);
  }

  private stripOf(part: Part): GainNode {
    const known = this.strips.get(part);
    if (known) return known;
    const { context } = this.rig;
    const strip = new GainNode(context);
    const side = new StereoPannerNode(context, { pan: part.pan ?? 0 });
    const send = new GainNode(context, { gain: instruments[part.voice].wet });
    strip.connect(side).connect(this.fade);
    side.connect(send).connect(this.echo);
    this.strips.set(part, strip);
    return strip;
  }

  private sound({ part, hz, long, gain }: Note, at: number): void {
    const sample = sampleOf(part.voice, hz);
    if (!sample) return;
    const { context } = this.rig;
    const { attack, release, isHeld, isDrum }: Instrument = instruments[part.voice];
    const start = at + Math.random() * LOOSE_SECONDS;
    const source = new AudioBufferSourceNode(context, {
      buffer: sample.buffer,
      playbackRate: isDrum ? 0.98 + Math.random() * 0.04 : hz / sample.hz,
    });
    const loud = gain * (0.9 + Math.random() * 0.18);
    const envelope = new GainNode(context, { gain: 0 });
    const body = isHeld ? long : sample.buffer.duration;
    const rise = Math.min(attack, body * 0.45);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(loud, start + rise);
    envelope.gain.setValueAtTime(loud, start + Math.max(rise, body));
    envelope.gain.setTargetAtTime(0, start + Math.max(rise, body), release / 4);
    source.connect(envelope).connect(this.stripOf(part));
    source.start(start);
    source.stop(start + body + release * 1.6);
    source.onended = () => envelope.disconnect();
  }
}
