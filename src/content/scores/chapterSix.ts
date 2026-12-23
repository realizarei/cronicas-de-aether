import type { Part, Score } from './types';

/** Brasaforte: tudo é batido a martelo, até a saudade. */
const c = (...chords: string[]) => chords.join(' | ');
const [EM, G, D, A, C, B] = [
  'E3 G3 B3',
  'G2 B2 D3',
  'D3 F#3 A3',
  'A2 C3 E3',
  'C3 E3 G3',
  'B2 D#3 F#3',
];

const anvils: readonly Part[] = [
  { voice: 'taiko', gain: 0.38, hits: 'X...x...' },
  { voice: 'snap', gain: 0.2, hits: '..X...X.', pan: 0.35 },
  { voice: 'drum', gain: 0.2, hits: 'x.xxx.xx' },
  { voice: 'bass', gain: 0.32, pattern: 'r..rf.r.', octave: -1 },
];

/** Canção de trabalho: a cidade inteira martela no mesmo tempo. */
const brasaforte: Score = {
  bpm: 176,
  bar: 8,
  form: 'IAAB',
  sections: {
    I: { chords: c(EM, EM), parts: anvils },
    A: {
      chords: c(EM, G, D, EM, C, G, B, EM),
      parts: [
        {
          voice: 'brass',
          gain: 0.22,
          tune:
            'E4 - G4 - B4 - - - D5 - B4 G4 D4 - - - F#4 - A4 - D5 - C5 - B4 - - - E4 - - . ' +
            'E4 - G4 - C5 - - - B4 - D5 - G4 - - - F#4 - A4 - B4 - D#4 - E4 - - - - - . .',
        },
        { voice: 'marimba', gain: 0.2, pattern: '01210121', octave: 1, pan: -0.3 },
        ...anvils,
      ],
    },
    B: {
      chords: c(C, D, EM, EM, C, D, G, B),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.2,
          pan: 0.15,
          tune:
            'G5 - - E5 C5 - E5 - F#5 - - D5 A4 - D5 - G5 - F#5 - E5 - B4 - E5 - - - - - - . ' +
            'G5 - - E5 G5 - C6 - B5 - - A5 F#5 - D5 - B4 - D5 - G5 - B5 - A5 - F#5 - D#5 - - .',
        },
        { voice: 'choir', gain: 0.18, hold: true },
        ...anvils,
      ],
    },
  },
};

const slagDrums: readonly Part[] = [
  { voice: 'taiko', gain: 0.5, hits: 'X..X..X.X..X..X.' },
  { voice: 'snap', gain: 0.22, hits: '....X.......X...', pan: 0.3 },
  { voice: 'drum', gain: 0.22, hits: 'x.xxx.xxx.xxx.xx' },
  { voice: 'cello', gain: 0.3, pattern: 'rrrfrr1rrrrfrr21' },
  { voice: 'stabs', gain: 0.3, pattern: 'r.....r...r.....', octave: 1, heat: 1, pan: -0.3 },
  { voice: 'shaker', gain: 0.08, hits: 'xxxxxxxxxxxxxxxx', heat: 1 },
];

const slag: Score = {
  bpm: 168,
  bar: 8,
  form: 'IABA',
  sections: {
    I: { chords: c('E2 G2 B2', 'E2 G2 B2'), parts: slagDrums },
    A: {
      chords: c(
        'E2 G2 B2',
        'E2 G2 B2',
        'F2 A2 C3',
        'E2 G2 B2',
        'C2 E2 G2',
        'A1 C2 E2',
        'B1 D#2 F#2',
        'E2 G2 B2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.28,
          tune:
            'E3 - - G3 B3 - - - A3 - G3 - E3 - - - F3 - - A3 C4 - - - B3 - - - G3 - - . ' +
            'G3 - - C4 E4 - - - E4 - C4 - A3 - - - F#4 - - - D#4 - B3 - E4 - - - - - - .',
        },
        { voice: 'choir', gain: 0.28, hold: true, octave: 1, heat: 2 },
        ...slagDrums,
      ],
    },
    B: {
      chords: c(
        'C2 E2 G2',
        'D2 F#2 A2',
        'E2 G2 B2',
        'E2 G2 B2',
        'C2 E2 G2',
        'D2 F#2 A2',
        'B1 D#2 F#2',
        'B1 D#2 F#2',
      ),
      parts: [
        {
          voice: 'strings',
          gain: 0.32,
          tune:
            'E5 - - - C5 - G4 - F#5 - - - D5 - A4 - G5 - - - F#5 - E5 - B4 - - - - - - . ' +
            'G5 - - - E5 - C5 - A5 - - - F#5 - D5 - B5 - - - A5 - F#5 - D#5 - - - - - - .',
        },
        { voice: 'choir', gain: 0.24, hold: true, octave: 1 },
        ...slagDrums,
      ],
    },
  },
};

/** Os sinos de cinza, contando como foi o dia. */
const bells: Score = {
  bpm: 66,
  bar: 8,
  form: 'A',
  sections: {
    A: {
      chords: c(EM, C, G, D, A, EM, C, B),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.19,
          pan: 0.15,
          tune:
            'B5 - - - G5 - E5 - G5 - - - - - . . D5 - - - G5 - B5 - A5 - - - - - . . ' +
            'C5 - - - E5 - A5 - G5 - - - E5 - . . E5 - G5 - C6 - B5 - F#5 - - - D#5 - - .',
        },
        { voice: 'harp', gain: 0.18, pattern: '0..1..2.', octave: 1, pan: -0.25 },
        { voice: 'strings', gain: 0.11, hold: true },
      ],
    },
  },
};

export const chapterSix = { brasaforte, slag, bells } satisfies Record<string, Score>;
