import type { Part, Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [BM, G, D, A, EM, FS] = [
  'B2 D3 F#3',
  'G2 B2 D3',
  'D3 F#3 A3',
  'A2 C#3 E3',
  'E3 G3 B3',
  'F#2 A#2 C#3',
];

/** Cristalys: frio, com alguém cantando muito longe. */
const cristalys: Score = {
  bpm: 84,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(BM, G, D, A, EM, BM, G, FS),
      parts: [
        {
          voice: 'flute',
          gain: 0.2,
          tune:
            'F#5 - - - D5 - B4 - D5 - - - - - . . A5 - - - F#5 - D5 - E5 - - - - - . . ' +
            'G5 - - - E5 - B4 - D5 - - - F#5 - . . B5 - - - A5 - G5 - F#5 - - - - - . .',
        },
        { voice: 'musicbox', gain: 0.12, pattern: '0.1.2.1.', octave: 2, pan: 0.35 },
        { voice: 'strings', gain: 0.15, hold: true },
      ],
    },
    B: {
      chords: c(G, A, BM, BM, EM, G, FS, FS),
      parts: [
        {
          voice: 'choir',
          gain: 0.24,
          octave: 1,
          tune:
            'D4 - - - G4 - B4 - C#5 - - - A4 - - - D5 - - - B4 - F#4 - B4 - - - - - . . ' +
            'E4 - - - G4 - B4 - D5 - - - B4 - - - C#5 - - - A#4 - F#4 - A#4 - - - - - . .',
        },
        { voice: 'harp', gain: 0.16, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        { voice: 'drone', gain: 0.12, hold: [0] },
      ],
    },
  },
};

const march: readonly Part[] = [
  { voice: 'taiko', gain: 0.46, hits: 'X...X...X.X.X...' },
  { voice: 'snap', gain: 0.2, hits: '..x...x...x...xx', pan: 0.3 },
  { voice: 'cello', gain: 0.28, pattern: 'r.rrf.r.r.rr1.r.' },
  { voice: 'drum', gain: 0.2, hits: 'x.xxx.xxx.xxx.xx', heat: 1 },
];
/** O Último Guardião: a marcha do treino do Ivo, devagar e em menor. */
const guardian: Score = {
  bpm: 144,
  bar: 8,
  form: 'ABA',
  sections: {
    A: {
      chords: c(
        'E2 G2 B2',
        'E2 G2 B2',
        'C2 E2 G2',
        'D2 F#2 A2',
        'E2 G2 B2',
        'A1 C2 E2',
        'B1 D#2 F#2',
        'E2 G2 B2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.28,
          tune:
            'E4 - E4 - B4 - - - A4 - G4 - E4 - - - C4 - E4 - G4 - - - F#4 - A4 - D4 - - - ' +
            'E4 - G4 - B4 - E5 - C5 - A4 - E4 - - - D#4 - F#4 - B4 - A4 - G4 - F#4 - E4 - - .',
        },
        { voice: 'choir', gain: 0.2, hold: true, octave: 1, heat: 1 },
        ...march,
      ],
    },
    B: {
      chords: c(
        'C2 E2 G2',
        'G2 B2 D3',
        'A1 C2 E2',
        'E2 G2 B2',
        'C2 E2 G2',
        'D2 F#2 A2',
        'B1 D#2 F#2',
        'B1 D#2 F#2',
      ),
      parts: [
        {
          voice: 'strings',
          gain: 0.28,
          tune:
            'G5 - - - E5 - C5 - D5 - - - B4 - - - C5 - - - E5 - A5 - G5 - - - E5 - - - ' +
            'G5 - - - C6 - B5 - A5 - - - F#5 - D5 - D#5 - - - F#5 - B5 - A5 - F#5 - D#5 - - .',
        },
        { voice: 'musicbox', gain: 0.12, pattern: '0.1.2.1.', octave: 2, pan: 0.35 },
        ...march,
      ],
    },
  },
};

const shatter: readonly Part[] = [
  { voice: 'taiko', gain: 0.46, hits: 'X..X..X.X..X.X.X' },
  { voice: 'snap', gain: 0.2, hits: '....X.......X..x', pan: 0.3 },
  { voice: 'cello', gain: 0.28, pattern: 'rrfrrf1frrfrrf21' },
  { voice: 'shaker', gain: 0.09, hits: 'xxxxxxxxxxxxxxxx' },
  { voice: 'stabs', gain: 0.24, pattern: 'r..r..r.r..r..r.', octave: 1, heat: 1, pan: -0.3 },
];
/** O Reflexo: a melodia sobe de um lado e desce igual do outro. */
const reflex: Score = {
  bpm: 176,
  bar: 8,
  form: 'ABAC',
  sections: {
    A: {
      chords: c(
        'B1 D2 F#2',
        'G1 B1 D2',
        'E2 G2 B2',
        'F#1 A#1 C#2',
        'B1 D2 F#2',
        'G1 B1 D2',
        'F#1 A#1 C#2',
        'B1 D2 F#2',
      ),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.2,
          octave: 1,
          pan: 0.35,
          tune:
            'B4 - D5 - F#5 - B5 - B5 - G5 - D5 - B4 - E5 - G5 - B5 - E6 - C#6 - A#5 - F#5 - C#5 - ' +
            'B4 - D5 - F#5 - B5 - B5 - G5 - D5 - B4 - F#5 - A#5 - C#6 - F#6 - D6 - B5 - F#5 - B4 -',
        },
        {
          voice: 'strings',
          gain: 0.28,
          pan: -0.2,
          tune:
            'F#5 - - - D5 - - - G5 - - - B5 - - - B5 - - - G5 - - - F#5 - - - A#5 - - - ' +
            'B5 - - - F#5 - - - D5 - - - G5 - - - A#5 - - - C#6 - - - B5 - - - - - - .',
        },
        ...shatter,
      ],
    },
    B: {
      chords: c(
        'E2 G2 B2',
        'B1 D2 F#2',
        'G1 B1 D2',
        'D2 F#2 A2',
        'E2 G2 B2',
        'G1 B1 D2',
        'F#1 A#1 C#2',
        'F#1 A#1 C#2',
      ),
      parts: [
        {
          voice: 'choir',
          gain: 0.3,
          octave: 1,
          tune:
            'G4 - - - B4 - - - F#4 - - - D4 - - - B4 - - - D5 - - - A4 - - - - - - - ' +
            'G4 - - - E4 - - - B4 - - - D5 - - - C#5 - - - A#4 - - - F#4 - - - - - - .',
        },
        ...shatter,
      ],
    },
    C: {
      chords: c(
        'G1 B1 D2',
        'A1 C#2 E2',
        'B1 D2 F#2',
        'B1 D2 F#2',
        'G1 B1 D2',
        'E2 G2 B2',
        'F#1 A#1 C#2',
        'F#1 A#1 C#2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.26,
          tune:
            'D4 - G4 - B4 - D5 - C#5 - - - A4 - E4 - F#4 - B4 - D5 - F#5 - D5 - - - B4 - - - ' +
            'G4 - B4 - D5 - G5 - E5 - - - B4 - G4 - F#4 - A#4 - C#5 - F#5 - E5 - C#5 - A#4 - - .',
        },
        { voice: 'strings', gain: 0.2, hold: true, octave: 1 },
        ...shatter,
      ],
    },
  },
};

/** O que volta, quase tudo de uma vez. */
const truth: Score = {
  bpm: 58,
  bar: 8,
  form: 'A',
  sections: {
    A: {
      chords: c(G, D, EM, BM, G, A, BM, FS),
      parts: [
        {
          voice: 'piano',
          gain: 0.26,
          tune:
            'B4 - - - D5 - G5 - F#5 - - - D5 - . . E5 - - - G5 - B4 - D5 - - - - - . . ' +
            'B4 - - - D5 - B5 - A5 - - - E5 - . . F#5 - - - D5 - B4 - C#5 - - - - - - .',
        },
        { voice: 'strings', gain: 0.13, hold: true },
      ],
    },
  },
};

export const chapterNine = { cristalys, guardian, reflex, truth } satisfies Record<string, Score>;
