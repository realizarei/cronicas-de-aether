import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [DM, C, BB, A, F, GM, AM] = [
  'D3 F3 A3',
  'C3 E3 G3',
  'A#2 D3 F3',
  'A2 C#3 E3',
  'F2 A2 C3',
  'G2 A#2 D3',
  'A2 C3 E3',
];

/** Biblioteca de Páginara: baixinho, para não levar um psiu. */
const library: Score = {
  bpm: 72,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(DM, DM, BB, C, DM, GM, A, A),
      parts: [
        { voice: 'harp', gain: 0.13, pattern: '0..1..2.', octave: 1, pan: -0.3 },
        { voice: 'cello', gain: 0.16, hold: true },
        {
          voice: 'musicbox',
          gain: 0.15,
          octave: 1,
          pan: 0.25,
          tune:
            'D5 - - - F5 - - - A4 - - - - - . . A#4 - - - D5 - - - C5 - - - E5 - - - ' +
            'D5 - - - A4 - F4 - G4 - - - A#4 - D5 - C#5 - - - - - - - . . . . . . . .',
        },
      ],
    },
    B: {
      chords: c(F, C, GM, DM, BB, GM, A, A),
      parts: [
        {
          voice: 'flute',
          gain: 0.14,
          tune:
            'A5 - - - F5 - C5 - G5 - - - E5 - - - D5 - - - G5 - A#5 - A5 - - - - - . . ' +
            'F5 - - - D5 - - - G5 - - - A#4 - - - E5 - - - - - - - . . . . . . . .',
        },
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'harp', gain: 0.11, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
      ],
    },
  },
};

/** Rascunho: um passo que começa, tropeça e não sabe como terminar. */
const draft: Score = {
  bpm: 108,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c(F, F, BB, C, F, AM, GM, C),
      parts: [
        { voice: 'marimba', gain: 0.17, pattern: '0.2.1.2.', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.22, pattern: 'r...f...', octave: -1 },
        {
          voice: 'flute',
          gain: 0.15,
          tune:
            'F5 - A5 - C5 - . . A5 - F5 - . . . . D5 - F5 - A#5 - - - G5 - E5 - C5 - . . ' +
            'A5 - C6 - A5 - F5 - E5 - C5 - A4 - - - D5 - G5 - A#5 - - - G5 - - - . . . .',
        },
        { voice: 'snap', gain: 0.12, hits: '..x...x.' },
      ],
    },
    B: {
      chords: c(DM, AM, BB, F, GM, DM, C, C),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.15,
          octave: 1,
          tune:
            'D5 - - - F5 - E5 - C5 - - - A4 - - - A#4 - D5 - F5 - - - C5 - - - A4 - - - ' +
            'G5 - F5 - D5 - - - A4 - D5 - F5 - - - E5 - - - G5 - - - . . . . . . . .',
        },
        { voice: 'harp', gain: 0.12, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.2, pattern: 'r...f...', octave: -1 },
      ],
    },
  },
};

/** A Borracha: um esfregar que não para, e a melodia tentando se escrever por cima. */
const eraser: Score = {
  bpm: 144,
  bar: 8,
  form: 'ABAB',
  sections: {
    A: {
      chords: c(DM, DM, BB, BB, GM, GM, A, A),
      parts: [
        { voice: 'cello', gain: 0.26, pattern: 'r.rrr.r.r.rrf.f.' },
        { voice: 'taiko', gain: 0.42, hits: 'X...X.X.X...X...' },
        { voice: 'shaker', gain: 0.08, hits: 'x.xxx.xxx.xxx.xx' },
        {
          voice: 'strings',
          gain: 0.22,
          tune:
            'D5 - - - A4 - D5 - F5 - - - E5 - D5 - F5 - - - D5 - A#4 - D5 - - - . . . . ' +
            'G5 - - - D5 - G5 - A#5 - - - A5 - G5 - A5 - - - E5 - C#5 - A4 - - - . . . .',
        },
        { voice: 'choir', gain: 0.15, hold: true, octave: 1, heat: 1 },
      ],
    },
    B: {
      chords: c(F, C, DM, DM, BB, GM, A, A),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.18,
          octave: 1,
          pan: 0.3,
          tune:
            'F5 - A5 - C6 - - - G5 - E5 - C5 - - - D5 - F5 - A5 - - - F5 - D5 - A4 - - - ' +
            'A#4 - D5 - F5 - A#5 - G5 - - - D5 - - - E5 - - - A5 - - - C#5 - - - - - . .',
        },
        { voice: 'cello', gain: 0.26, pattern: 'rrfrrrf1rrfrrf21' },
        { voice: 'taiko', gain: 0.44, hits: 'X..X..X.X..X.X.X' },
        { voice: 'stabs', gain: 0.18, pattern: 'r..r..r.r..r..r.', octave: 1, heat: 2 },
        { voice: 'snap', gain: 0.16, hits: '....x.......x..x', heat: 1, pan: -0.3 },
      ],
    },
  },
};

export const chapterEleven = { library, draft, eraser } satisfies Record<string, Score>;
