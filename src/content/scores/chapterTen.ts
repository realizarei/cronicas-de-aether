import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [F, C, DM, BB, GM, AM] = [
  'F2 A2 C3',
  'C3 E3 G3',
  'D3 F3 A3',
  'A#2 D3 F3',
  'G2 A#2 D3',
  'A2 C3 E3',
];
const [A, EB, E] = ['A2 C#3 E3', 'D#3 G3 A#3', 'E3 G3 B3'];

/** Soníria: a manhã de Aurora lembrada de cabeça, um pouco mais lenta do que era. */
const dream: Score = {
  bpm: 76,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(F, AM, BB, F, DM, GM, C, C),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.19,
          octave: 1,
          tune:
            'C5 - - - A4 - F4 - E4 - - - A4 - C5 - D5 - - - F5 - D5 - C5 - - - - - . . ' +
            'F5 - - - D5 - A4 - A#4 - - - D5 - G5 - E5 - - - C5 - G4 - C5 - - - - - . .',
        },
        { voice: 'harp', gain: 0.13, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        { voice: 'strings', gain: 0.12, hold: true },
      ],
    },
    B: {
      chords: c(BB, C, AM, DM, GM, EB, F, F),
      parts: [
        {
          voice: 'flute',
          gain: 0.18,
          tune:
            'F5 - - - D5 - A#4 - G5 - - - E5 - C5 - E5 - - - C5 - A4 - F5 - - - D5 - - - ' +
            'G5 - - - D5 - A#4 - D#5 - - - G5 - A#5 - A5 - - - F5 - C5 - F5 - - - - - . .',
        },
        { voice: 'choir', gain: 0.14, hold: true },
      ],
    },
  },
};

/** O Pesadelo: a mesma caixinha, num tom que não fecha. */
const nightmare: Score = {
  bpm: 152,
  bar: 8,
  form: 'ABAB',
  sections: {
    A: {
      chords: c(DM, DM, EB, DM, GM, DM, A, A),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.19,
          octave: 1,
          pan: 0.3,
          tune:
            'D5 - F5 - A5 - - - G#5 - F5 - D5 - - - D#5 - G5 - A#5 - - - A5 - F5 - D5 - - - ' +
            'G5 - A#5 - D6 - - - A5 - F5 - D5 - - - C#5 - E5 - A5 - - - G5 - E5 - C#5 - - .',
        },
        { voice: 'cello', gain: 0.27, pattern: 'r.rrf.r.r.rr1.r.' },
        { voice: 'taiko', gain: 0.42, hits: 'X.....X.X...X...' },
        { voice: 'choir', gain: 0.16, hold: true, octave: 1, heat: 1 },
        { voice: 'snap', gain: 0.17, hits: '....x.......x..x', heat: 1, pan: -0.3 },
      ],
    },
    B: {
      chords: c(BB, A, DM, DM, BB, E, A, A),
      parts: [
        {
          voice: 'strings',
          gain: 0.25,
          tune:
            'F5 - - - D5 - A#4 - C#5 - - - E5 - A5 - F5 - - - A5 - D6 - C6 - - - A5 - - - ' +
            'A#5 - - - F5 - D5 - G5 - - - B5 - E5 - E5 - - - C#5 - - - A4 - - - - - . .',
        },
        { voice: 'cello', gain: 0.27, pattern: 'rrfrrf1frrfrrf21' },
        { voice: 'taiko', gain: 0.44, hits: 'X..X..X.X..X.X.X' },
        { voice: 'shaker', gain: 0.08, hits: 'xxxxxxxxxxxxxxxx' },
        { voice: 'stabs', gain: 0.2, pattern: 'r..r..r.r..r..r.', octave: 1, heat: 2 },
      ],
    },
  },
};

export const chapterTen = { dream, nightmare } satisfies Record<string, Score>;
