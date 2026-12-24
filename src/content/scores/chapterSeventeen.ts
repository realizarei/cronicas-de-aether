import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [C, G, F, AM, EM, DM, E] = [
  'C3 E3 G3',
  'G2 B2 D3',
  'F2 A2 C3',
  'A2 C3 E3',
  'E3 G3 B3',
  'D3 F3 A3',
  'E3 G#3 B3',
];

/** Lúmen: bonita, perfeita, e sempre a mesma frase. */
const white: Score = {
  bpm: 84,
  bar: 8,
  form: 'AAAB',
  sections: {
    A: {
      chords: c(C, G, C, G),
      parts: [
        { voice: 'choir', gain: 0.1, hold: true, octave: 1 },
        { voice: 'harp', gain: 0.13, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        {
          voice: 'musicbox',
          gain: 0.13,
          octave: 1,
          pan: 0.3,
          tune: 'E5 - G5 - E5 - C5 - D5 - G5 - D5 - B4 - E5 - G5 - E5 - C5 - D5 - - - - - . .',
        },
      ],
    },
    // A mesma frase, com uma nota fora do lugar.
    B: {
      chords: c(C, G, C, E),
      parts: [
        { voice: 'choir', gain: 0.1, hold: true, octave: 1 },
        { voice: 'harp', gain: 0.13, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        {
          voice: 'musicbox',
          gain: 0.13,
          octave: 1,
          pan: 0.3,
          tune: 'E5 - G5 - E5 - C5 - D5 - G5 - D5 - B4 - E5 - G5 - E5 - C5 - G#4 - - - - - . .',
        },
      ],
    },
  },
};

/** O andar de baixo: uma canção de berço para trezentas camas. */
const cradle: Score = {
  bpm: 54,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(AM, EM, F, E),
      parts: [
        { voice: 'drone', gain: 0.1, hold: [0] },
        {
          voice: 'piano',
          gain: 0.14,
          tune: 'E5 - - C5 - - B4 - - G4 - - A4 - - C5 - - B4 - - - - .',
        },
      ],
    },
    B: {
      chords: c(DM, AM, F, E),
      parts: [
        { voice: 'strings', gain: 0.08, hold: true },
        {
          voice: 'musicbox',
          gain: 0.1,
          octave: 1,
          tune: 'A4 - - F5 - - E5 - - C5 - - A4 - - F4 - - G#4 - - - - .',
        },
      ],
    },
  },
};

/** O Serafim Primeiro: um coro que não para de sorrir. */
const seraph: Score = {
  bpm: 148,
  bar: 8,
  form: 'AABB',
  sections: {
    A: {
      chords: c(AM, F, C, G, AM, F, DM, E),
      parts: [
        { voice: 'choir', gain: 0.2, hold: true, octave: 1 },
        { voice: 'cello', gain: 0.25, pattern: 'rrfrrrfr' },
        {
          voice: 'musicbox',
          gain: 0.17,
          octave: 1,
          tune:
            'E5 - A5 - C6 - A5 - F5 - A5 - C6 - F5 - G5 - C6 - E6 - C6 - D6 - B5 - G5 - D5 - ' +
            'E5 - A5 - C6 - E6 - F6 - C6 - A5 - F5 - D5 - F5 - A5 - D6 - B5 - G#5 - E5 - . .',
        },
        { voice: 'taiko', gain: 0.42, hits: 'X..X..X.' },
        { voice: 'shaker', gain: 0.08, hits: 'xxxxxxxx', heat: 1 },
        { voice: 'stabs', gain: 0.17, pattern: 'r..r..r.', octave: 1, heat: 2 },
      ],
    },
    B: {
      chords: c(DM, AM, E, AM, F, G, E, E),
      parts: [
        { voice: 'choir', gain: 0.22, hold: true, octave: 1 },
        { voice: 'cello', gain: 0.26, pattern: 'r.rrf.rr' },
        {
          voice: 'strings',
          gain: 0.22,
          tune:
            'F5 - - - A5 - - - E5 - - - C5 - - - B4 - - - E5 - G#5 - A5 - - - E5 - - - ' +
            'C6 - - - A5 - F5 - D6 - - - B5 - G5 - G#5 - - - B5 - - - E6 - - - - - . .',
        },
        { voice: 'taiko', gain: 0.44, hits: 'X..X.XX.' },
        { voice: 'brass', gain: 0.16, pattern: 'r...f...', heat: 2 },
      ],
    },
  },
};

export const chapterSeventeen = { white, cradle, seraph } satisfies Record<string, Score>;
