import type { Part, Score } from './types';

/** O mar: tudo balança em três, e quase tudo é alegre. */
const c = (...chords: string[]) => chords.join(' | ');
const [C, G, A, F, DM, EM] = [
  'C3 E3 G3',
  'G2 B2 D3',
  'A2 C3 E3',
  'F2 A2 C3',
  'D3 F3 A3',
  'E3 G3 B3',
];

/** Duas pessoas, um barco remendado e o sol se pondo. */
const voyage: Score = {
  bpm: 92,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(C, EM, F, C, A, F, DM, G),
      parts: [
        {
          voice: 'flute',
          gain: 0.19,
          tune:
            'G4 - C5 E5 - D5 B4 - - G4 - - A4 - C5 F5 - E5 E5 - - - - . ' +
            'E5 - D5 C5 - A4 C5 - - A4 - - F4 - A4 D5 - C5 B4 - - - - .',
        },
        { voice: 'harp', gain: 0.24, pattern: '012.21', octave: 1, pan: -0.25 },
        { voice: 'bass', gain: 0.24, pattern: 'r.....', octave: -1 },
        { voice: 'strings', gain: 0.1, hold: true },
      ],
    },
    B: {
      chords: c(F, G, EM, A, DM, G, C, C),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.17,
          pan: 0.2,
          tune:
            'A4 - C5 F5 - A5 G5 - - D5 - - B4 - E5 G5 - E5 C5 - - A4 - - ' +
            'F5 - E5 D5 - A4 B4 - D5 G5 - F5 E5 - - C5 - - C5 - - - - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '012.21', octave: 1, pan: -0.25 },
        { voice: 'bass', gain: 0.24, pattern: 'r..f..', octave: -1 },
        { voice: 'strings', gain: 0.13, hold: true },
      ],
    },
  },
};

/** Debaixo d'água: a mesma melodia, afogada. */
const abyss: Score = {
  bpm: 60,
  bar: 6,
  form: 'A',
  sections: {
    A: {
      chords: c('A2 C3 E3', 'F2 A2 C3', 'D2 F2 A2', 'E2 G#2 B2'),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.18,
          tune: 'E4 - A4 C5 - B4 G#4 - - E4 - - D4 - F4 A4 - G#4 E4 - - - - .',
        },
        { voice: 'choir', gain: 0.26, hold: true },
        { voice: 'drone', gain: 0.3, pattern: 'r...........', octave: -1 },
        { voice: 'taiko', gain: 0.2, hits: 'x.x...' },
      ],
    },
  },
};

/** O recife: a água vai e volta. */
const reef: Score = {
  bpm: 126,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(A, F, G, EM, A, F, DM, 'E3 G#3 B3'),
      parts: [
        {
          voice: 'flute',
          gain: 0.18,
          tune:
            'E5 - - C5 - A4 C5 - - F5 - - D5 - - B4 - G4 B4 - - - - . ' +
            'E5 - - G5 - E5 A5 - - F5 - - D5 - F5 A5 - F5 E5 - - - - .',
        },
        { voice: 'marimba', gain: 0.24, pattern: '012121', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.28, pattern: 'r..f..', octave: -1 },
        { voice: 'shaker', gain: 0.07, hits: 'x.xx.x' },
        { voice: 'drum', gain: 0.18, hits: 'x..x..' },
      ],
    },
    B: {
      chords: c(F, G, A, A, F, G, C, 'E3 G#3 B3'),
      parts: [
        {
          voice: 'strings',
          gain: 0.22,
          tune:
            'C5 - - F5 - - D5 - - G5 - - E5 - - - - - C5 - - A4 - - ' +
            'A5 - - F5 - - B5 - - G5 - - G5 - - E5 - - G#5 - - - - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '012121', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.28, pattern: 'r..f..', octave: -1 },
        { voice: 'drum', gain: 0.2, hits: 'X..x.x' },
        { voice: 'shaker', gain: 0.07, hits: 'xxxxxx' },
      ],
    },
  },
};

const deck: readonly Part[] = [
  { voice: 'bass', gain: 0.32, pattern: 'r.f.r.f.', octave: -1 },
  { voice: 'drum', gain: 0.26, hits: 'X...X...' },
  { voice: 'snap', gain: 0.14, hits: '..x...x.' },
  { voice: 'shaker', gain: 0.07, hits: 'x.xxx.xx' },
];

/** Marujada: todo mundo bate o pé no convés. */
const maraveu: Score = {
  bpm: 192,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(C, G, A, F, C, G, F, C),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.22,
          pan: 0.15,
          tune:
            'G5 - E5 G5 C6 - G5 E5 G5 - D5 G5 B5 - G5 D5 E5 - C5 E5 A5 - E5 C5 F5 - A5 G5 F5 E5 D5 - ' +
            'G5 - E5 G5 C6 - G5 E5 D5 E5 D5 B4 G4 - B4 D5 F5 - E5 D5 C5 - A4 B4 C5 - - - - - . .',
        },
        { voice: 'marimba', gain: 0.2, pattern: '.1.2.1.2', octave: 1, pan: -0.35 },
        ...deck,
      ],
    },
    B: {
      chords: c(F, C, G, A, F, C, G, G),
      parts: [
        {
          voice: 'flute',
          gain: 0.2,
          tune:
            'A5 - - F5 A5 - C6 - G5 - - E5 G5 - - - B5 - - G5 B5 - D6 - C6 - - A5 E5 - - - ' +
            'A5 - - F5 A5 - C6 - G5 - E5 - C5 - - - D5 - E5 - F5 - G5 - B5 - G5 - D5 - - .',
        },
        { voice: 'fiddle', gain: 0.12, pattern: '0.120.12', octave: 1, pan: 0.3 },
        { voice: 'harp', gain: 0.18, pattern: '.1.2.1.2', octave: 1, pan: -0.35 },
        ...deck,
      ],
    },
  },
};

/** Caixinha de música de quem jura que está tudo bem. */
const coral: Score = {
  bpm: 104,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(F, C, DM, A, 'A#2 D3 F3', F, 'G2 A#2 D3', C),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.18,
          pan: 0.15,
          tune:
            'A5 - - C6 - - G5 - - E5 - - F5 - G5 A5 - - E5 - - - - . ' +
            'D5 - F5 A#5 - - A5 - G5 F5 - - G5 - - A#5 - A5 G5 - - - - .',
        },
        { voice: 'marimba', gain: 0.2, pattern: '012.21', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.22, pattern: 'r.....', octave: -1 },
        { voice: 'strings', gain: 0.1, hold: true },
      ],
    },
    B: {
      chords: c('A#2 D3 F3', C, A, DM, 'A#2 D3 F3', C, F, F),
      parts: [
        {
          voice: 'flute',
          gain: 0.16,
          tune:
            'D5 - - F5 - - E5 - - G5 - - E5 - C5 A4 - - F5 - - D5 - - ' +
            'F5 - - A#5 - - G5 - E5 C5 - - F5 - - - - - A4 - - - - .',
        },
        { voice: 'harp', gain: 0.2, pattern: '012.21', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.22, pattern: 'r..f..', octave: -1 },
        { voice: 'strings', gain: 0.13, hold: true },
      ],
    },
  },
};

const [EB, DD, BB, AB] = ['D#2 G2 A#2', 'D2 F#2 A2', 'A#1 D2 F2', 'G#1 C2 D#2'];
/** Três cabeças, três camadas: pedra no grave, água no agudo, e o coro quando sai a última. */
const tideDrums: readonly Part[] = [
  { voice: 'taiko', gain: 0.46, hits: 'X..x..X.x...' },
  { voice: 'cello', gain: 0.3, pattern: 'rrrfrrrrrfrr' },
  { voice: 'drum', gain: 0.2, hits: 'x.xx.xx.xx.x' },
  { voice: 'harp', gain: 0.18, pattern: '012121012121', octave: 2, heat: 1, pan: 0.35 },
  { voice: 'stabs', gain: 0.3, pattern: 'r.....r..r..', octave: 1, heat: 2, pan: -0.25 },
  { voice: 'choir', gain: 0.3, hold: true, octave: 1, heat: 2 },
];

const hydra: Score = {
  bpm: 200,
  bar: 12,
  form: 'IABA',
  sections: {
    I: { chords: c('G2 A#2 D3', 'G2 A#2 D3'), parts: tideDrums },
    A: {
      chords: c('G2 A#2 D3', EB, 'C2 D#2 G2', DD),
      parts: [
        {
          voice: 'brass',
          gain: 0.28,
          tune:
            'G3 - - - - A#3 D4 - - - - - D#4 - - D4 - - A#3 - - G3 - - ' +
            'C4 - - - - D4 D#4 - - G4 - - F#4 - - - - - D4 - - - - .',
        },
        ...tideDrums,
      ],
    },
    B: {
      chords: c(AB, BB, 'G2 A#2 D3', DD),
      parts: [
        {
          voice: 'strings',
          gain: 0.32,
          tune:
            'C5 - - D#5 - - G#5 - - G5 - - F5 - - D5 - - A#4 - - D5 - - ' +
            'G5 - - A5 - - A#5 - - G5 - - F#5 - - - - - D5 - - - - .',
        },
        ...tideDrums,
      ],
    },
  },
};

/** Noite na praia: a viagem, devagar, com uma nota fora do lugar. */
const shore: Score = {
  bpm: 66,
  bar: 6,
  form: 'A',
  sections: {
    A: {
      chords: c(C, EM, F, C, A, F, DM, 'G2 A#2 D3'),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.16,
          tune:
            'G4 - C5 E5 - D5 B4 - - G4 - - A4 - C5 F5 - E5 E5 - - - - . ' +
            'E5 - D5 C5 - A4 C5 - - A4 - - F4 - A4 D5 - C5 A#4 - - - - .',
        },
        { voice: 'strings', gain: 0.13, hold: true },
        { voice: 'harp', gain: 0.16, pattern: '0..1..', octave: 1, pan: -0.25 },
      ],
    },
  },
};

export const chapterFour = {
  hydra,
  shore,
  voyage,
  abyss,
  reef,
  maraveu,
  coral,
} satisfies Record<string, Score>;
