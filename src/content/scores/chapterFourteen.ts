import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [DM, C, BB, GM, A, F] = [
  'D3 F3 A3',
  'C3 E3 G3',
  'A#2 D3 F3',
  'G2 A#2 D3',
  'A2 C#3 E3',
  'F2 A2 C3',
];
/** A música do rio. Cada lado da trincheira sabe só a metade. */
const RIVER_ONE = 'D5 - - - F5 - - - E5 - D5 - C5 - - - A4 - - - C5 - - - D5 - - - - - . .';
const RIVER_TWO = 'F5 - - - A5 - - - G5 - F5 - E5 - - - D5 - - - E5 - C5 - D5 - - - - - . .';

/** Trincália: a canção que os dois lados cantam para atrapalhar o outro. */
const trench: Score = {
  bpm: 72,
  bar: 8,
  form: 'ABC',
  sections: {
    A: {
      chords: c(DM, C, F, DM),
      parts: [
        { voice: 'drone', gain: 0.09, hold: [0] },
        { voice: 'flute', gain: 0.16, tune: RIVER_ONE, pan: -0.55 },
        { voice: 'drum', gain: 0.14, hits: 'X.....x.' },
      ],
    },
    B: {
      chords: c(BB, C, GM, DM),
      parts: [
        { voice: 'drone', gain: 0.09, hold: [0] },
        { voice: 'fiddle', gain: 0.13, tune: RIVER_TWO, pan: 0.55 },
        { voice: 'drum', gain: 0.14, hits: 'X.....x.' },
      ],
    },
    C: {
      chords: c(DM, C, F, DM, BB, C, A, DM),
      parts: [
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'harp', gain: 0.12, pattern: '0.1.2.1.', octave: 1 },
        { voice: 'flute', gain: 0.13, tune: `${RIVER_ONE} ${RIVER_TWO}`, pan: -0.3 },
      ],
    },
  },
};

/** Os Dois Generais: marcha contra marcha. */
const generals: Score = {
  bpm: 144,
  bar: 8,
  form: 'AABB',
  sections: {
    A: {
      chords: c(DM, DM, BB, A, DM, C, BB, A),
      parts: [
        { voice: 'cello', gain: 0.28, pattern: 'r.rrr.rr' },
        {
          voice: 'brass',
          gain: 0.19,
          pan: -0.4,
          tune:
            'D5 - D5 F5 A5 - - - A5 - G5 F5 D5 - - - A#5 - A5 F5 D5 - F5 - E5 - C#5 - A4 - - - ' +
            'D5 - D5 F5 A5 - D6 - C6 - G5 - E5 - G5 - A#5 - A5 - F5 - D5 - E5 - - - C#5 - . .',
        },
        { voice: 'drum', gain: 0.34, hits: 'X.xxX.xx' },
        { voice: 'taiko', gain: 0.42, hits: 'X...X...' },
        { voice: 'choir', gain: 0.14, hold: true, heat: 1 },
      ],
    },
    B: {
      chords: c(GM, DM, A, DM, GM, F, A, A),
      parts: [
        { voice: 'cello', gain: 0.28, pattern: 'rr.rrr.r' },
        {
          voice: 'strings',
          gain: 0.22,
          pan: 0.4,
          tune:
            'G5 - - A#5 - - D6 - A5 - - F5 - - D5 - C#5 - - E5 - - A5 - F5 - - - D5 - - - ' +
            'A#5 - - G5 - - D5 - C5 - - F5 - - A5 - E5 - G5 - C#6 - E6 - A5 - - - - - . .',
        },
        { voice: 'drum', gain: 0.36, hits: 'X.xxXxXx' },
        { voice: 'taiko', gain: 0.44, hits: 'X..X..X.' },
        { voice: 'stabs', gain: 0.2, pattern: 'r..r..r.', octave: 1, heat: 1 },
        { voice: 'choir', gain: 0.17, hold: true, octave: 1, heat: 2 },
      ],
    },
  },
};

export const chapterFourteen = { trench, generals } satisfies Record<string, Score>;
