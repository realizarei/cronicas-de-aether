import type { Part, Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [C, AM, F, G, EM, DM, E] = [
  'C3 E3 G3',
  'A2 C3 E3',
  'F2 A2 C3',
  'G2 B2 D3',
  'E2 G2 B2',
  'D3 F3 A3',
  'E2 G#2 B2',
];
/** O tique-taque está em tudo. */
const tick: readonly Part[] = [
  { voice: 'marimba', gain: 0.16, pattern: '0.2.0.2.', octave: 2, pan: -0.4 },
  { voice: 'snap', gain: 0.1, hits: 'x...x...', pan: 0.4 },
];

/** Horavã: uma caixinha de música que volta sempre ao mesmo compasso. */
const horava: Score = {
  bpm: 132,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(C, AM, F, G, C, EM, F, G),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.22,
          pan: 0.1,
          tune:
            'E5 - G5 - C6 - B5 G5 A5 - - - E5 - - . F5 - A5 - C6 - A5 F5 G5 - - - D5 - - . ' +
            'E5 - G5 - C6 - D6 C6 B5 - - - G5 - - . A5 - C6 - F5 - A5 - G5 - F5 - D5 - B4 .',
        },
        { voice: 'harp', gain: 0.16, pattern: '0.1.2.1.', octave: 1, pan: 0.25 },
        { voice: 'bass', gain: 0.22, pattern: 'r...f...', octave: -1 },
        ...tick,
      ],
    },
    B: {
      chords: c(AM, EM, F, C, DM, AM, E, E),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.16,
          tune:
            'A5 - - - C6 - B5 A5 G5 - - - E5 - - . F5 - - - A5 - G5 F5 E5 - - - G5 - - . ' +
            'D5 - - - F5 - A5 - C6 - - - A5 - E5 - G#5 - - - B5 - A5 - G#5 - - - - - . .',
        },
        { voice: 'strings', gain: 0.13, hold: true },
        { voice: 'bass', gain: 0.22, pattern: 'r...f...', octave: -1 },
        ...tick,
      ],
    },
  },
};

const waltz: readonly Part[] = [
  { voice: 'drum', gain: 0.26, hits: 'X..x.x' },
  { voice: 'cello', gain: 0.28, pattern: 'r..1.2' },
  { voice: 'shaker', gain: 0.09, hits: 'xxxxxx', heat: 1 },
  { voice: 'taiko', gain: 0.34, hits: 'X....x', heat: 1 },
];
/** A Mímica dança com quem ela copia. */
const mimic: Score = {
  bpm: 196,
  bar: 6,
  form: 'ABAC',
  sections: {
    A: {
      chords: c(
        'D2 F2 A2',
        'D2 F2 A2',
        'G2 A#2 D3',
        'A1 C#2 E2',
        'D2 F2 A2',
        'A#1 D2 F2',
        'A1 C#2 E2',
        'D2 F2 A2',
      ),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.26,
          tune:
            'D5 - F5 A5 - G#5 A5 - F5 D5 - . G5 - A#5 D6 - C#6 E5 - - C#5 - . ' +
            'D5 - F5 A5 - D6 A#5 - F5 D5 - F5 E5 - C#5 A4 - C#5 D5 - - - - .',
        },
        { voice: 'musicbox', gain: 0.12, pattern: '0.12.1', octave: 2, pan: 0.35 },
        ...waltz,
      ],
    },
    B: {
      chords: c(
        'A#1 D2 F2',
        'F2 A2 C3',
        'G2 A#2 D3',
        'D2 F2 A2',
        'D#2 G2 A#2',
        'A#1 D2 F2',
        'E2 G#2 B2',
        'A1 C#2 E2',
      ),
      parts: [
        {
          voice: 'choir',
          gain: 0.26,
          octave: 1,
          tune:
            'F4 - - A#4 - - A4 - - C5 - - A#4 - - D5 - - A4 - - F4 - - ' +
            'G4 - - A#4 - - F4 - - D5 - - B4 - - G#4 - - A4 - - C#5 - -',
        },
        { voice: 'stabs', gain: 0.22, pattern: '..r..r', octave: 1, heat: 1 },
        ...waltz,
      ],
    },
    C: {
      chords: c(
        'D2 F2 A2',
        'C2 E2 G2',
        'A#1 D2 F2',
        'A1 C#2 E2',
        'D2 F2 A2',
        'G2 A#2 D3',
        'A1 C#2 E2',
        'A1 C#2 E2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.22,
          tune:
            'A4 - - D5 - F5 E5 - - C5 - - D5 - - F5 - A#5 A5 - - E5 - - ' +
            'F5 - - D5 - A4 A#4 - - D5 - G5 E5 - C#5 A4 - - C#5 - - - - .',
        },
        { voice: 'strings', gain: 0.2, hold: true, octave: 1 },
        ...waltz,
      ],
    },
  },
};

const toll: readonly Part[] = [
  { voice: 'taiko', gain: 0.5, hits: 'X.......X...X...' },
  { voice: 'marimba', gain: 0.2, pattern: '0.2.0.2.0.2.0.2.', octave: 1, pan: -0.35 },
  { voice: 'cello', gain: 0.3, pattern: 'rrrr1rrrrrrr2r1r' },
  { voice: 'snap', gain: 0.18, hits: '....X.......X...', pan: 0.3, heat: 1 },
  { voice: 'drum', gain: 0.24, hits: 'x.xxx.xxx.xxx.xx', heat: 2 },
];
/** Doze batidas, de novo e de novo. */
const midnight: Score = {
  bpm: 160,
  bar: 8,
  form: 'ABA',
  sections: {
    A: {
      chords: c(
        'C2 D#2 G2',
        'C2 D#2 G2',
        'G#1 C2 D#2',
        'G1 B1 D2',
        'C2 D#2 G2',
        'F2 G#2 C3',
        'G1 B1 D2',
        'C2 D#2 G2',
      ),
      parts: [
        {
          voice: 'choir',
          gain: 0.3,
          octave: 1,
          tune:
            'G4 - - - - - - - D#5 - - - C5 - - - G#4 - - - - - C5 - B4 - - - - - - . ' +
            'G4 - - - C5 - D#5 - F5 - - - G#5 - - - G5 - - - D5 - B4 - C5 - - - - - - .',
        },
        { voice: 'brass', gain: 0.22, hold: [0], heat: 1 },
        ...toll,
      ],
    },
    B: {
      chords: c(
        'G#1 C2 D#2',
        'A#1 D2 F2',
        'C2 D#2 G2',
        'C2 D#2 G2',
        'F2 G#2 C3',
        'D#2 G2 A#2',
        'D2 F2 G#2',
        'G1 B1 D2',
      ),
      parts: [
        {
          voice: 'strings',
          gain: 0.3,
          tune:
            'C6 - - G#5 - D#5 G#5 - D6 - - A#5 - F5 A#5 - D#6 - - C6 - G5 C6 - G5 - - - - - - . ' +
            'C6 - - G#5 - F5 C6 - A#5 - - G5 - D#5 A#5 - G#5 - - F5 - D5 G#5 - G5 - - - B5 - - .',
        },
        ...toll,
      ],
    },
  },
};

/** Cem anos de café da manhã. */
const farewell: Score = {
  bpm: 62,
  bar: 8,
  form: 'A',
  sections: {
    A: {
      chords: c(C, EM, F, C, AM, DM, F, G),
      parts: [
        {
          voice: 'piano',
          gain: 0.28,
          tune:
            'E5 - - - G5 - - - B4 - - - - - . . A4 - - - C5 - E5 - G4 - - - - - . . ' +
            'C5 - - - E5 - A5 - F5 - - - D5 - . . A4 - C5 - F5 - E5 - D5 - - - - - - .',
        },
        { voice: 'strings', gain: 0.13, hold: true },
        { voice: 'harp', gain: 0.12, pattern: '0..1..2.', octave: 1, pan: -0.25 },
      ],
    },
  },
};

export const chapterEight = { horava, mimic, midnight, farewell } satisfies Record<string, Score>;
