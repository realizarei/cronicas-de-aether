import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [EM, C, G, D, AM, B] = [
  'E3 G3 B3',
  'C3 E3 G3',
  'G2 B2 D3',
  'D3 F#3 A3',
  'A2 C3 E3',
  'B2 D#3 F#3',
];

/** Vitrália: poucas notas de vidro, para nada quebrar. */
const vitrine: Score = {
  bpm: 66,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(EM, EM, C, C, G, D, EM, EM),
      parts: [
        { voice: 'harp', gain: 0.1, pattern: '0...1...', octave: 1, pan: -0.35 },
        {
          voice: 'musicbox',
          gain: 0.14,
          octave: 1,
          pan: 0.25,
          tune:
            'B4 - - - - - . . E5 - - - - - . . G5 - - - E5 - - - C5 - - - - - . . ' +
            'D5 - - - B4 - - - A4 - - - F#4 - - - G4 - - - - - - - . . . . . . . .',
        },
      ],
    },
    B: {
      chords: c(AM, AM, EM, EM, C, D, B, B),
      parts: [
        { voice: 'strings', gain: 0.07, hold: true },
        {
          voice: 'musicbox',
          gain: 0.13,
          octave: 1,
          tune:
            'C5 - - - E5 - - - A4 - - - - - . . G4 - - - B4 - - - E5 - - - - - . . ' +
            'E5 - - - G5 - - - F#5 - - - D5 - - - D#5 - - - - - - - . . . . . . . .',
        },
      ],
    },
  },
};

/** Relicário: uma valsa bem-educada que vai perdendo a paciência. */
const reliquary: Score = {
  bpm: 152,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(EM, EM, C, C, AM, AM, B, B),
      parts: [
        { voice: 'bass', gain: 0.24, pattern: 'r.....', octave: -1 },
        { voice: 'harp', gain: 0.14, pattern: '..1.2.', octave: 1, pan: -0.3 },
        {
          voice: 'musicbox',
          gain: 0.18,
          octave: 1,
          tune:
            'E5 - - G5 - B5 A5 - - G5 - E5 E5 - - G5 - C6 B5 - - - - - ' +
            'C5 - - E5 - A5 G5 - - E5 - C5 B4 - - D#5 - F#5 B5 - - - - -',
        },
        { voice: 'taiko', gain: 0.4, hits: 'X.....', heat: 1 },
        { voice: 'shaker', gain: 0.08, hits: '..x.x.', heat: 1 },
      ],
    },
    B: {
      chords: c(G, D, EM, C, G, D, B, B),
      parts: [
        { voice: 'cello', gain: 0.24, pattern: 'r.f.f.' },
        {
          voice: 'strings',
          gain: 0.18,
          tune:
            'B5 - - - - - A5 - - - - - G5 - - E5 - - C5 - - E5 - - ' +
            'D5 - - G5 - - F#5 - - A5 - - B5 - - - - - D#5 - - - - -',
        },
        { voice: 'taiko', gain: 0.44, hits: 'X..x..', heat: 1 },
        { voice: 'stabs', gain: 0.16, pattern: '..r.r.', octave: 1, heat: 2 },
        { voice: 'choir', gain: 0.13, hold: true, octave: 1, heat: 2 },
      ],
    },
  },
};

export const chapterTwelve = { vitrine, reliquary } satisfies Record<string, Score>;
