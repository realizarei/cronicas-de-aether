import type { Part, Score } from './types';

/**
 * As músicas do capítulo 2. A canção de ninar da árvore-mãe está em quase todas: escondida na
 * cidade, inteira em Cantiga e, na luta, deformada até o povo cantar.
 */

const [BM, G, D, A, EM, FS] = [
  'B2 D3 F#3',
  'G2 B2 D3',
  'D3 F#3 A3',
  'A2 C#3 E3',
  'E3 G3 B3',
  'F#2 A#2 C#3',
];
const [DM, AS, F, GM, AA, DS] = [
  'D3 F3 A3',
  'A#2 D3 F3',
  'F3 A3 C4',
  'G2 A#2 D3',
  'A2 C#3 E3',
  'D#3 G3 A#3',
];
const c = (...chords: string[]) => chords.join(' | ');

const LULLABY =
  'D5 - - - F#5 - A5 - - - - - B5 - - - A5 - F#5 - - - - - ' +
  'E5 - - - F#5 - D5 - - - B4 - A4 - - - B4 - D5 - - - - - ' +
  'G5 - - - F#5 - E5 - - - - - F#5 - - - E5 - D5 - - - - - ' +
  'B4 - - - D5 - E5 - - - F#5 - D5 - - - - - . . . . . .';
const LULLABY_CHORDS = c(D, D, G, D, EM, BM, A, BM, G, EM, D, BM, G, A, D, D);

/** A cidade nas copas, de noite: madeira, água e alguém tocando longe. */
const raizalta: Score = {
  bpm: 84,
  bar: 8,
  form: 'IABAC',
  sections: {
    I: {
      chords: c(BM, G, BM, A),
      parts: [
        { voice: 'marimba', gain: 0.27, pattern: '0.21.012', octave: 1, pan: -0.3 },
        { voice: 'shaker', gain: 0.05, hits: '..x...xx' },
        { voice: 'drone', gain: 0.12, pattern: 'r...............', octave: -1 },
      ],
    },
    A: {
      chords: c(BM, G, D, A, BM, G, EM, FS),
      parts: [
        {
          voice: 'flute',
          gain: 0.2,
          pan: 0.2,
          tune:
            'F#5 - - E5 D5 - B4 - D5 - - - B4 - G4 - A4 - - B4 D5 - F#5 - E5 - - - - - C#5 - ' +
            'F#5 - - E5 D5 - B4 - G5 - - F#5 D5 - B4 - E5 - G5 - F#5 - E5 - C#5 - - - A#4 - - -',
        },
        { voice: 'marimba', gain: 0.25, pattern: '0.21.012', octave: 1, pan: -0.35 },
        { voice: 'bass', gain: 0.27, pattern: 'r..r..f.', octave: -1 },
        { voice: 'strings', gain: 0.11, hold: true },
        { voice: 'drum', gain: 0.13, hits: 'x..x..x.' },
        { voice: 'shaker', gain: 0.05, hits: 'x.x.x.xx' },
      ],
    },
    B: {
      chords: c(G, A, BM, BM, G, A, D, FS),
      parts: [
        {
          voice: 'cello',
          gain: 0.28,
          tune:
            'B3 - - - D4 - G4 - E4 - - - C#4 - A3 - D4 - - C#4 B3 - - - F#4 - - - - - D4 - ' +
            'G4 - - F#4 D4 - B3 - E4 - - - A4 - - - F#4 - - E4 D4 - A3 - C#4 - - - A#3 - - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '02120212', octave: 1, pan: 0.35 },
        { voice: 'strings', gain: 0.15, hold: true },
        { voice: 'choir', gain: 0.13, hold: true },
        { voice: 'taiko', gain: 0.15, hits: 'X.....x.' },
      ],
    },
    C: {
      chords: c(D, G, EM, A),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.18,
          pan: 0.3,
          tune: 'D5 - - F#5 A5 - - - B5 - - A5 F#5 - - - E5 - - F#5 D5 - B4 - A4 - - - - - . .',
        },
        { voice: 'marimba', gain: 0.17, pattern: '0..2..1.', octave: 1, pan: -0.35 },
        { voice: 'strings', gain: 0.11, hold: true },
      ],
    },
  },
};

const CS = 'C#3 E3 G#3';
const LOW_A = 'A2 C#3 E3';
const NEAPOLITAN = 'D3 F#3 A3';
const GS = 'G#2 C3 D#3';

/** Debaixo da cidade: pingos, terra e alguma coisa batendo palma muito longe. */
const roots: Score = {
  bpm: 58,
  bar: 8,
  form: 'IABA',
  sections: {
    I: {
      chords: c(CS, CS, NEAPOLITAN, CS),
      parts: [
        { voice: 'drone', gain: 0.34, pattern: 'r...............', octave: -1 },
        { voice: 'marimba', gain: 0.17, pattern: '....2.........0.', octave: 1, pan: 0.5 },
        { voice: 'heart', gain: 0.22, hits: 'X...............' },
      ],
    },
    A: {
      chords: c(CS, LOW_A, CS, NEAPOLITAN, CS, LOW_A, NEAPOLITAN, GS),
      parts: [
        {
          voice: 'cello',
          gain: 0.27,
          tune:
            'C#4 - - - E4 - D4 - C#4 - - - - - A3 - G#3 - - - C#4 - E4 - D4 - - - - - . . ' +
            '. . . . G#4 - F#4 - E4 - - - C#4 - A3 - D4 - - C#4 D4 - F#4 - D#4 - - - C4 - - .',
        },
        { voice: 'drone', gain: 0.26, pattern: 'r...............', octave: -1 },
        { voice: 'strings', gain: 0.12, hold: true },
        { voice: 'marimba', gain: 0.15, pattern: '..2.....0.....1.', octave: 1, pan: 0.45 },
      ],
    },
    B: {
      chords: c(CS, NEAPOLITAN, CS, GS),
      parts: [
        { voice: 'musicbox', gain: 0.14, pattern: '0..2....1.......', octave: 2, pan: -0.45 },
        { voice: 'choir', gain: 0.19, hold: true },
        { voice: 'drone', gain: 0.26, pattern: 'r...............', octave: -1 },
        { voice: 'snap', gain: 0.07, hits: '......x...x.....', pan: 0.6 },
        { voice: 'heart', gain: 0.24, hits: 'X.......' },
      ],
    },
  },
};

const waltz: readonly Part[] = [
  { voice: 'bass', gain: 0.32, pattern: 'r.....', octave: -1 },
  { voice: 'harp', gain: 0.2, pattern: '..1.2.', pan: -0.3 },
  { voice: 'snap', gain: 0.1, hits: '..x.x.', pan: 0.2 },
  { voice: 'taiko', gain: 0.24, hits: 'X.....', heat: 1 },
  { voice: 'stabs', gain: 0.34, pattern: '..2.2.', heat: 1, pan: 0.25 },
  { voice: 'drum', gain: 0.25, hits: 'X.xX.x', heat: 2 },
  { voice: 'choir', gain: 0.24, hold: true, heat: 2 },
];
const STAR_TURN =
  'A5 - F5 - A5 - D6 - - - A5 - A#5 - G5 - A#5 - A5 - - - F5 - ' +
  'D5 - F5 - A#5 - G5 - - - D5 - C#5 - E5 - G5 - F5 - - - . .';
const TWIRL =
  'D5 - - F5 - A#5 A5 - - C6 - A5 A#5 - A5 G5 - D5 F5 - - - - D5 ' +
  'D#5 - G5 A#5 - G5 F5 - D5 A4 - - C#5 - E5 G5 - E5 A5 - - - - .';

/** O Grande Teatro das Raízes: uma valsa de caixinha de música que perde a paciência. */
const theater: Score = {
  bpm: 158,
  bar: 6,
  form: 'IABAC',
  sections: {
    I: { chords: c(DM, DM, AA, DM), parts: waltz },
    A: {
      chords: c(DM, DM, GM, DM, AS, GM, AA, DM),
      parts: [
        { voice: 'musicbox', gain: 0.22, tune: STAR_TURN },
        { voice: 'fiddle', gain: 0.17, tune: STAR_TURN, octave: -1, heat: 1, pan: 0.2 },
        { voice: 'brass', gain: 0.17, hold: [0], octave: -1, heat: 2 },
        ...waltz,
      ],
    },
    B: {
      chords: c(AS, F, GM, DM, DS, DM, AA, AA),
      parts: [
        { voice: 'fiddle', gain: 0.21, tune: TWIRL, pan: 0.15 },
        { voice: 'flute', gain: 0.12, tune: TWIRL, octave: 1, heat: 1, pan: -0.25 },
        { voice: 'strings', gain: 0.15, hold: true },
        ...waltz,
      ],
    },
    C: {
      chords: c(DM, DS, DM, AA),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.2,
          tune: 'D6 - - A5 - - G5 - A#5 D#6 - - D6 - - A5 - F5 E5 - - C#5 - -',
        },
        { voice: 'heart', gain: 0.4, hits: 'X.....' },
        {
          voice: 'brass',
          gain: 0.2,
          tune: 'D3 - - - - - D#3 - - - - - D3 - - - - - C#3 - - - - .',
          heat: 1,
        },
        ...waltz,
      ],
    },
  },
};

/** Cantiga: a canção inteira, como quem canta para a água. */
const cantiga: Score = {
  bpm: 92,
  bar: 6,
  form: 'IAB',
  sections: {
    I: {
      chords: c(D, G, D, A),
      parts: [
        { voice: 'harp', gain: 0.3, pattern: '0.12.1', octave: 1, pan: -0.2 },
        { voice: 'strings', gain: 0.08, hold: true },
      ],
    },
    A: {
      chords: LULLABY_CHORDS,
      parts: [
        { voice: 'flute', gain: 0.2, tune: LULLABY, pan: 0.15 },
        { voice: 'harp', gain: 0.28, pattern: '0.12.1', octave: 1, pan: -0.3 },
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'bass', gain: 0.22, pattern: 'r.....', octave: -1 },
      ],
    },
    B: {
      chords: LULLABY_CHORDS,
      parts: [
        { voice: 'cello', gain: 0.26, tune: LULLABY, octave: -1 },
        { voice: 'choir', gain: 0.15, hold: true },
        { voice: 'harp', gain: 0.24, pattern: '0.21.2', octave: 1, pan: -0.3 },
        { voice: 'musicbox', gain: 0.1, pattern: '......2..1..', octave: 2, pan: 0.4 },
        { voice: 'bass', gain: 0.22, pattern: 'r..f..', octave: -1 },
      ],
    },
  },
};

/** A árvore-mãe. É a mesma canção: gritada por ela e, no fim, cantada por todos. */
const mother: Score = {
  bpm: 132,
  bar: 6,
  form: 'IA',
  sections: {
    I: {
      chords: c(BM, BM, FS, BM),
      parts: [
        { voice: 'taiko', gain: 0.32, hits: 'X..x.x' },
        { voice: 'stabs', gain: 0.4, pattern: 'r.rr1r', pan: -0.2 },
        {
          voice: 'brass',
          gain: 0.24,
          tune: 'B2 - - - - - - - - D3 - - C#3 - - - - - B2 - - - - .',
        },
      ],
    },
    A: {
      chords: LULLABY_CHORDS,
      parts: [
        { voice: 'brass', gain: 0.29, tune: LULLABY, octave: -2, until: 1 },
        { voice: 'stabs', gain: 0.42, pattern: 'r.rr1r', pan: -0.2, until: 1 },
        { voice: 'taiko', gain: 0.32, hits: 'X..x.x', until: 1 },
        { voice: 'drum', gain: 0.24, hits: '..xX.x', until: 1 },
        { voice: 'bass', gain: 0.26, pattern: 'r.r.rf', octave: -1, until: 1 },
        { voice: 'fiddle', gain: 0.15, pattern: '012021', octave: 1, heat: 1, until: 1, pan: 0.35 },
        { voice: 'choir', gain: 0.24, hold: true, heat: 1, until: 1 },
        // O povo chega, e a melodia finalmente é bonita.
        { voice: 'choir', gain: 0.4, tune: LULLABY, octave: -1, heat: 2 },
        { voice: 'flute', gain: 0.18, tune: LULLABY, heat: 2, pan: 0.2 },
        { voice: 'strings', gain: 0.26, hold: true, heat: 2 },
        { voice: 'harp', gain: 0.24, pattern: '0.21.2', octave: 1, heat: 2, pan: -0.35 },
        { voice: 'bass', gain: 0.28, pattern: 'r.....', octave: -1, heat: 2 },
        { voice: 'taiko', gain: 0.17, hits: 'X.....', heat: 2 },
      ],
    },
  },
};

export const chapterTwo = { raizalta, roots, theater, cantiga, mother } satisfies Record<
  string,
  Score
>;
