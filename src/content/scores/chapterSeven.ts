import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [D, G, A, BM, EM, F, C] = [
  'D3 F#3 A3',
  'G2 B2 D3',
  'A2 C#3 E3',
  'B2 D3 F#3',
  'E3 G3 B3',
  'F3 A3 C4',
  'C3 E3 G3',
];

/** Altoraio: compasso que gira como cata-vento, com uma melodia que nunca pousa. */
const altoraio: Score = {
  bpm: 152,
  bar: 6,
  form: 'AAB',
  sections: {
    A: {
      chords: c(D, G, BM, A, G, D, EM, A),
      parts: [
        {
          voice: 'flute',
          gain: 0.24,
          pan: 0.1,
          tune:
            'A5 - F#5 D5 - E5 F#5 - - G5 - B5 A5 - - F#5 - D5 E5 - - - - . ' +
            'B5 - G5 D5 - G5 A5 - - F#5 - D5 G5 - F#5 E5 - B4 C#5 - - - - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '012321', octave: 1, pan: -0.3 },
        { voice: 'strings', gain: 0.12, hold: true },
        { voice: 'bass', gain: 0.24, pattern: 'r..f..', octave: -1 },
        { voice: 'shaker', gain: 0.07, hits: 'x.xx.x' },
      ],
    },
    B: {
      chords: c(BM, F, C, G, BM, EM, G, A),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.18,
          pan: 0.15,
          tune:
            'D5 - - F#5 - - A5 - - C6 - - G5 - - E5 - - D5 - - B4 - . ' +
            'F#5 - - D5 - F#5 G5 - - B5 - - A5 - G5 F#5 - G5 E5 - - - - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '012321', octave: 1, pan: -0.3 },
        { voice: 'choir', gain: 0.12, hold: true, octave: 1 },
        { voice: 'bass', gain: 0.24, pattern: 'r..f..', octave: -1 },
        { voice: 'drum', gain: 0.12, hits: 'x..x..' },
      ],
    },
  },
};

const rush = [
  { voice: 'taiko', gain: 0.42, hits: 'X..X..X.X..X..XX' },
  { voice: 'snap', gain: 0.2, hits: '....X.......X..x', pan: 0.3 },
  { voice: 'shaker', gain: 0.09, hits: 'xxxxxxxxxxxxxxxx' },
  { voice: 'cello', gain: 0.28, pattern: 'rrfrrfrrrrfrrf1f' },
  { voice: 'stabs', gain: 0.24, pattern: '..r..r....r..r..', octave: 1, heat: 1, pan: -0.3 },
] as const;

/** A queda: nunca chega ao chão, e por isso a música também não resolve. */
const tempest: Score = {
  bpm: 184,
  bar: 8,
  form: 'ABAC',
  sections: {
    A: {
      chords: c(
        'D2 F2 A2',
        'D2 F2 A2',
        'A#1 D2 F2',
        'C2 E2 G2',
        'D2 F2 A2',
        'F2 A2 C3',
        'G2 A#2 D3',
        'A1 C#2 E2',
      ),
      parts: [
        {
          voice: 'strings',
          gain: 0.3,
          tune:
            'D5 - F5 A5 - G5 F5 E5 D5 - - A4 - - - - A#4 - D5 F5 - A5 G5 F5 E5 - - C5 - - - - ' +
            'D5 - F5 A5 - D6 C6 A5 C6 - A5 F5 - - - - A#5 - A5 G5 - F5 E5 D5 C#5 - - E5 - - - .',
        },
        ...rush,
      ],
    },
    B: {
      chords: c(
        'A#1 D2 F2',
        'C2 E2 G2',
        'D2 F2 A2',
        'D2 F2 A2',
        'G2 A#2 D3',
        'A1 C#2 E2',
        'D2 F2 A2',
        'A1 C#2 E2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.26,
          tune:
            'F4 - - - A#4 - D5 - E5 - - - C5 - G4 - A4 - - - - - F4 - D4 - - - - - - . ' +
            'G4 - - - A#4 - D5 - C#5 - - - E5 - A4 - F5 - - - E5 - D5 - C#5 - - - - - - .',
        },
        { voice: 'choir', gain: 0.24, hold: true, octave: 1, heat: 1 },
        ...rush,
      ],
    },
    C: {
      chords: c(
        'G2 A#2 D3',
        'D2 F2 A2',
        'A#1 D2 F2',
        'F2 A2 C3',
        'G2 A#2 D3',
        'D2 F2 A2',
        'A1 C#2 E2',
        'A1 C#2 E2',
      ),
      parts: [
        {
          voice: 'flute',
          gain: 0.24,
          tune:
            'D6 - - A#5 - - G5 - A5 - - F5 - - D5 - F5 - - A#5 - - D6 - C6 - - - - - - . ' +
            'D6 - - A#5 - - G5 - F5 - - A5 - - D6 - E6 - - C#6 - - A5 - E5 - - - - - - .',
        },
        { voice: 'strings', gain: 0.2, hold: true, octave: 1 },
        ...rush,
      ],
    },
  },
};

/** Chuva de pipas. */
const kites: Score = {
  bpm: 92,
  bar: 6,
  form: 'A',
  sections: {
    A: {
      chords: c(D, A, BM, G, D, G, A, D),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.2,
          pan: 0.15,
          tune:
            'F#5 - A5 D6 - - C#6 - A5 E5 - - D5 - F#5 B5 - A5 G5 - - - - . ' +
            'F#5 - G5 A5 - D6 B5 - G5 D5 - - E5 - F#5 G5 - E5 D5 - - - - .',
        },
        { voice: 'harp', gain: 0.2, pattern: '012321', octave: 1, pan: -0.25 },
        { voice: 'strings', gain: 0.14, hold: true },
      ],
    },
  },
};

export const chapterSeven = { altoraio, tempest, kites } satisfies Record<string, Score>;
