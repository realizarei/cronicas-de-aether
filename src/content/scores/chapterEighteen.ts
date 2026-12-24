import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [D, BM, G, A, EM, FS, DM, BB, GM, A7] = [
  'D3 F#3 A3',
  'B2 D3 F#3',
  'G2 B2 D3',
  'A2 C#3 E3',
  'E3 G3 B3',
  'F#2 A#2 C#3',
  'D3 F3 A3',
  'A#2 D3 F3',
  'G2 A#2 D3',
  'A2 C#3 E3',
];
/** A canção de ninar da árvore-mãe, que se escondeu no jogo inteiro. */
const LULLABY =
  'D5 - - - F#5 - A5 - - - - - B5 - - - A5 - F#5 - - - - - ' +
  'E5 - - - F#5 - D5 - - - B4 - A4 - - - B4 - D5 - - - - -';

/** A véspera: todo mundo em volta da fogueira, sem dizer o que está pensando. */
const eve: Score = {
  bpm: 62,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(BM, G, D, A, BM, G, EM, FS),
      parts: [
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'harp', gain: 0.13, pattern: '0.1.2.', octave: 1, pan: -0.3 },
        {
          voice: 'flute',
          gain: 0.15,
          tune:
            'F#5 - - D5 - - B4 - - - - - A4 - - D5 - - E5 - - - - - ' +
            'F#5 - - D5 - B4 G4 - - - - - B4 - - E5 - - C#5 - - - - .',
        },
      ],
    },
    B: {
      chords: c(D, BM, G, D, EM, BM, G, A),
      parts: [
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'piano', gain: 0.13, tune: LULLABY, pan: 0.2 },
      ],
    },
  },
};

/** Por dentro da Estrela: a mesma canção, muito longe. */
const starDoor: Score = {
  bpm: 58,
  bar: 6,
  form: 'A',
  sections: {
    A: {
      chords: c(D, BM, G, D, EM, BM, G, A),
      parts: [
        { voice: 'drone', gain: 0.09, hold: [0] },
        { voice: 'choir', gain: 0.09, hold: true, octave: 1 },
        { voice: 'musicbox', gain: 0.13, octave: 1, tune: LULLABY },
      ],
    },
  },
};

/** O Devorador: todas as lutas numa só. */
const devourer: Score = {
  bpm: 156,
  bar: 8,
  form: 'AABB',
  sections: {
    A: {
      chords: c(DM, DM, BB, A7, DM, GM, A7, A7),
      parts: [
        { voice: 'cello', gain: 0.3, pattern: 'rrfrrrfr' },
        { voice: 'taiko', gain: 0.5, hits: 'X..X.XX.' },
        {
          voice: 'brass',
          gain: 0.2,
          tune:
            'D5 - - - A4 - D5 - F5 - - - E5 - D5 - A#5 - - - A5 - F5 - E5 - - - C#5 - - - ' +
            'D5 - - - F5 - A5 - A#5 - - - G5 - D5 - C#5 - E5 - G5 - A#5 - A5 - - - - - . .',
        },
        { voice: 'choir', gain: 0.18, hold: true, octave: 1 },
        { voice: 'heart', gain: 0.4, hits: 'X.x.....', heat: 1 },
      ],
    },
    // No meio de tudo, a canção de ninar, em menor.
    B: {
      chords: c(GM, DM, BB, DM, GM, DM, A7, A7),
      parts: [
        { voice: 'cello', gain: 0.3, pattern: 'r.rrf.rr' },
        { voice: 'taiko', gain: 0.5, hits: 'X..X..XX' },
        {
          voice: 'strings',
          gain: 0.25,
          tune:
            'D5 - - - F5 - A5 - A#5 - - - A5 - F5 - E5 - F5 - D5 - A#4 - A4 - - - A#4 - D5 - ' +
            'G5 - - - F5 - E5 - F5 - - - D5 - A4 - C#5 - E5 - A5 - G5 - E5 - - - - - . .',
        },
        { voice: 'choir', gain: 0.2, hold: true, octave: 1 },
        { voice: 'stabs', gain: 0.18, pattern: 'r..r..r.', octave: 1, heat: 1 },
      ],
    },
  },
};

/** A volta para casa, a pé, com alguém falando sem parar. */
const dawn: Score = {
  bpm: 80,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(D, BM, G, D, EM, BM, G, A),
      parts: [
        { voice: 'bass', gain: 0.18, pattern: 'r.....' },
        { voice: 'harp', gain: 0.15, pattern: '0.1.2.', octave: 1, pan: -0.3 },
        { voice: 'flute', gain: 0.17, tune: LULLABY, pan: 0.15 },
      ],
    },
    B: {
      chords: c(G, D, A, BM, G, D, A, D),
      parts: [
        { voice: 'bass', gain: 0.18, pattern: 'r..f..' },
        { voice: 'harp', gain: 0.14, pattern: '012121', octave: 1, pan: -0.3 },
        { voice: 'strings', gain: 0.12, hold: true },
        {
          voice: 'fiddle',
          gain: 0.15,
          tune:
            'B5 - - A5 - G5 F#5 - - D5 - - E5 - - C#5 - E5 D5 - - - - - ' +
            'G5 - - B5 - G5 A5 - - F#5 - D5 E5 - - G5 - C#5 D5 - - - - .',
        },
      ],
    },
  },
};

/** Casquinha crocante. */
const crust: Score = {
  bpm: 66,
  bar: 6,
  form: 'AAB',
  sections: {
    A: {
      chords: c(D, BM, G, D, EM, BM, G, A),
      parts: [
        { voice: 'piano', gain: 0.17, tune: LULLABY },
        { voice: 'piano', gain: 0.08, pattern: '..1.2.' },
      ],
    },
    B: {
      chords: c(G, D, EM, D, G, D, A, D),
      parts: [
        { voice: 'strings', gain: 0.11, hold: true },
        { voice: 'harp', gain: 0.11, pattern: '0.1.2.', octave: 1 },
        {
          voice: 'musicbox',
          gain: 0.13,
          octave: 1,
          tune:
            'G5 - - F#5 - E5 D5 - - A4 - - B4 - - D5 - E5 F#5 - - - - - ' +
            'G5 - - A5 - B5 A5 - - F#5 - D5 E5 - - C#5 - A4 D5 - - - - .',
        },
      ],
    },
  },
};

export const chapterEighteen = { eve, starDoor, devourer, dawn, crust } satisfies Record<
  string,
  Score
>;
