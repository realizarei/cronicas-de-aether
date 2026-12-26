import type { Hiss, Tone } from '@/core/audio/types';

export interface Sound {
  tones?: readonly Tone[];
  hisses?: readonly Hiss[];
}

const chime = (notes: readonly number[], gap: number, ms: number, gain: number): Tone[] =>
  notes.map((from, i) => ({ wave: 'triangle', from, ms, gain, delay: i * gap }));

/** Efeitos do jogo, montados com notas e chiados. */
export const sounds = {
  select: { tones: [{ wave: 'triangle', from: 520, ms: 30, gain: 0.12 }] },
  click: { tones: chime([523, 784], 45, 90, 0.26) },
  slash: { hisses: [{ from: 3200, to: 900, ms: 120, gain: 0.5, q: 1.2 }] },
  shoot: {
    tones: [{ wave: 'triangle', from: 760, to: 300, ms: 130, gain: 0.26 }],
    hisses: [{ from: 2400, to: 1200, ms: 70, gain: 0.16 }],
  },
  hit: {
    tones: [{ wave: 'square', from: 210, to: 85, ms: 80, gain: 0.18 }],
    hisses: [{ from: 1500, to: 320, ms: 80, gain: 0.5 }],
  },
  critical: {
    tones: [
      { wave: 'square', from: 260, to: 80, ms: 110, gain: 0.22 },
      { wave: 'triangle', from: 990, to: 1480, ms: 150, gain: 0.24, delay: 25 },
    ],
    hisses: [{ from: 2200, to: 300, ms: 130, gain: 0.6 }],
  },
  roll: { hisses: [{ from: 380, to: 1500, ms: 210, gain: 0.42, q: 0.7 }] },
  hurt: {
    tones: [{ wave: 'sawtooth', from: 280, to: 95, ms: 210, gain: 0.24 }],
    hisses: [{ from: 900, to: 200, ms: 140, gain: 0.4 }],
  },
  heal: { tones: chime([523, 659, 784, 1047], 60, 260, 0.2) },
  skill: {
    tones: [
      { wave: 'sine', from: 290, to: 1150, ms: 280, gain: 0.32 },
      { wave: 'triangle', from: 580, to: 1740, ms: 240, gain: 0.14, delay: 50 },
    ],
    hisses: [{ from: 500, to: 3600, ms: 320, gain: 0.26 }],
  },
  warn: { tones: [{ wave: 'square', from: 392, to: 370, ms: 85, gain: 0.1 }] },
  stomp: {
    tones: [{ wave: 'sine', from: 125, to: 36, ms: 380, gain: 0.95 }],
    hisses: [{ from: 520, to: 70, ms: 300, gain: 0.8, filter: 'lowpass' }],
  },
  breeze: { hisses: [{ from: 500, to: 1500, ms: 1400, gain: 0.3, q: 3, attack: 0.9 }] },
  wind: {
    hisses: [
      { from: 420, to: 760, ms: 2800, gain: 0.7, q: 1.4, attack: 0.35 },
      { from: 1500, to: 900, ms: 2600, gain: 0.3, q: 4, attack: 0.6 },
    ],
  },
  sink: {
    tones: [{ wave: 'sine', from: 240, to: 50, ms: 620, gain: 0.5 }],
    hisses: [{ from: 900, to: 140, ms: 700, gain: 0.6, filter: 'lowpass' }],
  },
  flicker: { tones: [{ wave: 'sine', from: 1175, to: 392, ms: 520, gain: 0.2 }] },
  gate: {
    tones: [
      { wave: 'sine', from: 74, to: 110, ms: 2600, gain: 0.6, attack: 0.7 },
      { wave: 'triangle', from: 220, to: 330, ms: 2600, gain: 0.16, attack: 1 },
    ],
    hisses: [{ from: 180, to: 2600, ms: 2700, gain: 0.4, attack: 1.4 }],
  },
  heart: {
    tones: [
      { wave: 'sine', from: 78, to: 42, ms: 190, gain: 0.5 },
      { wave: 'sine', from: 70, to: 36, ms: 260, gain: 0.62, delay: 280 },
    ],
  },
  wave: { hisses: [{ from: 320, to: 1500, ms: 1900, gain: 0.32, q: 0.8, attack: 0.7 }] },
  zap: {
    tones: [
      { wave: 'square', from: 1400, to: 220, ms: 150, gain: 0.12 },
      { wave: 'sawtooth', from: 900, to: 1500, ms: 120, gain: 0.08, delay: 70 },
    ],
    hisses: [{ from: 4200, to: 2000, ms: 170, gain: 0.24, q: 2 }],
  },
  splash: {
    tones: [{ wave: 'sine', from: 620, to: 980, ms: 110, gain: 0.12 }],
    hisses: [{ from: 1400, to: 3200, ms: 260, gain: 0.26, q: 1.4 }],
  },
  rail: {
    tones: [{ wave: 'square', from: 210, to: 150, ms: 45, gain: 0.07 }],
    hisses: [{ from: 2600, to: 1500, ms: 60, gain: 0.2, q: 4 }],
  },
  drill: {
    tones: [{ wave: 'sawtooth', from: 90, to: 170, ms: 900, gain: 0.16, attack: 0.1 }],
    hisses: [{ from: 900, to: 2200, ms: 900, gain: 0.3, q: 3, attack: 0.1 }],
  },
  bounce: { tones: [{ wave: 'sine', from: 170, to: 680, ms: 230, gain: 0.46 }] },
  pop: {
    tones: [{ wave: 'sine', from: 480, to: 110, ms: 170, gain: 0.42 }],
    hisses: [{ from: 1100, to: 260, ms: 130, gain: 0.3 }],
  },
  shimmer: { tones: chime([1319, 1760, 2093], 70, 420, 0.09) },
  knock: {
    tones: [
      { wave: 'sine', from: 150, to: 60, ms: 130, gain: 0.7 },
      { wave: 'sine', from: 140, to: 55, ms: 150, gain: 0.7, delay: 260 },
    ],
    hisses: [{ from: 700, to: 150, ms: 90, gain: 0.45, filter: 'lowpass' }],
  },
  scream: {
    tones: [
      { wave: 'sawtooth', from: 880, to: 220, ms: 620, gain: 0.16 },
      { wave: 'square', from: 660, to: 180, ms: 700, gain: 0.08, delay: 40 },
    ],
    hisses: [{ from: 3000, to: 600, ms: 600, gain: 0.35, q: 2 }],
  },
  notice: { tones: chime([392, 523, 659, 784, 1047], 85, 380, 0.24) },
  fall: { tones: [{ wave: 'triangle', from: 440, to: 98, ms: 950, gain: 0.34 }] },
  /** A pena no papel. */
  scratch: {
    tones: chime([784, 1175], 90, 220, 0.07),
    hisses: [
      { from: 2600, to: 3600, ms: 130, gain: 0.26, q: 4 },
      { from: 3200, to: 2000, ms: 180, gain: 0.22, q: 4 },
    ],
  },
  /** A Borracha esfregando o chão. */
  rub: {
    tones: [{ wave: 'triangle', from: 130, to: 80, ms: 420, gain: 0.14 }],
    hisses: [{ from: 500, to: 1300, ms: 420, gain: 0.5, q: 2 }],
  },
  thud: {
    tones: [{ wave: 'sine', from: 120, to: 34, ms: 360, gain: 0.75 }],
    hisses: [{ from: 900, to: 90, ms: 260, gain: 0.5, filter: 'lowpass' }],
  },
  crumbs: {
    tones: [{ wave: 'square', from: 340, to: 190, ms: 90, gain: 0.08 }],
    hisses: [{ from: 1800, to: 500, ms: 240, gain: 0.3, q: 1 }],
  },
  blow: {
    hisses: [{ from: 240, to: 1600, ms: 900, gain: 0.55, q: 1 }],
    tones: [{ wave: 'sine', from: 210, to: 320, ms: 700, gain: 0.08 }],
  },
  /** Vidro tocado de leve. */
  clink: { tones: chime([1568, 2093], 45, 160, 0.09) },
  shatter: {
    tones: chime([2349, 1760, 2637, 1976], 28, 190, 0.08),
    hisses: [{ from: 6000, to: 2200, ms: 260, gain: 0.34, q: 1 }],
  },
  /** O assobio do herói: as quatro primeiras notas da canção de ninar. Ninguém comenta. */
  whistle: {
    tones: [1175, 1480, 1760, 1976].map((from, i) => ({
      wave: 'sine' as const,
      from: from * 0.97,
      to: from,
      ms: i === 3 ? 620 : 260,
      gain: 0.13,
      delay: i * 270,
    })),
  },
  /** Dois tapinhas no bolso. */
  pocket: {
    hisses: [0, 190].map((delay) => ({
      from: 700,
      to: 260,
      ms: 70,
      gain: 0.4,
      filter: 'lowpass' as const,
      delay,
    })),
  },
  /** Uma arquibancada inteira. */
  cheer: {
    hisses: [
      { from: 700, to: 1500, ms: 1500, gain: 0.34, q: 1, attack: 160 },
      { from: 1600, to: 900, ms: 1900, gain: 0.22, q: 1, attack: 300 },
    ],
    tones: chime([392, 494, 587, 784], 90, 260, 0.07),
  },
  /** O trinco da vitrine. */
  latch: {
    tones: [{ wave: 'square', from: 520, to: 390, ms: 45, gain: 0.09 }],
    hisses: [{ from: 2400, to: 1800, ms: 40, gain: 0.2, q: 3 }],
  },
  shh: { hisses: [{ from: 3800, to: 3200, ms: 520, gain: 0.3, q: 2, attack: 120 }] },
  bell: { tones: chime([523, 1046, 1568], 8, 900, 0.13) },
  glide: { hisses: [{ from: 900, to: 4200, ms: 420, gain: 0.3, q: 2 }] },
  sand: { hisses: [{ from: 1500, to: 900, ms: 900, gain: 0.34, q: 1, attack: 180 }] },
} satisfies Record<string, Sound>;

export type SoundId = keyof typeof sounds;
