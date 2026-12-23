import type { Part, Score } from './types';

/** O deserto: uma escala que sobe torta, como calor em cima da areia. */
const c = (...chords: string[]) => chords.join(' | ');
const [D, DS, GM, CM, AS, AM] = [
  'D3 F#3 A3',
  'D#3 G3 A#3',
  'G2 A#2 D3',
  'C3 D#3 G3',
  'A#2 D3 F3',
  'A2 C3 D#3',
];

const BAZAAR =
  'A4 - A#4 A4 F#4 - D#4 D4 F#4 - - - G4 - A4 - A#4 - C5 A#4 A4 - G4 - F#4 - D#4 - D4 - - . ' +
  'D5 - C5 A#4 A4 - A#4 - C5 - A#4 A4 G4 - F#4 - G4 - A4 A#4 A4 G4 F#4 D#4 D4 - - - - - . .';

const hands = (gain: number): readonly Part[] => [
  { voice: 'drum', gain, hits: 'X..xX.x.' },
  { voice: 'snap', gain: gain * 0.45, hits: '..x..x.x', pan: 0.35 },
  { voice: 'shaker', gain: gain * 0.28, hits: 'x.xxx.xx', pan: -0.3 },
];

/** Âmbarra: bazar cheio, e o sol pesando. */
const ambarra: Score = {
  bpm: 104,
  bar: 8,
  form: 'IABA',
  sections: {
    I: {
      chords: c(D, D, DS, D),
      parts: [
        ...hands(0.24),
        { voice: 'harp', gain: 0.26, pattern: '0.12.210', octave: 1, pan: -0.25 },
        { voice: 'drone', gain: 0.13, pattern: 'r...............', octave: -1 },
      ],
    },
    A: {
      chords: c(D, D, DS, D, GM, CM, DS, D),
      parts: [
        { voice: 'fiddle', gain: 0.18, tune: BAZAAR, pan: 0.18 },
        { voice: 'harp', gain: 0.24, pattern: '0.12.210', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.3, pattern: 'r..rf.r.', octave: -1 },
        ...hands(0.24),
      ],
    },
    B: {
      chords: c(GM, GM, D, D, CM, GM, DS, D),
      parts: [
        {
          voice: 'flute',
          gain: 0.19,
          pan: -0.15,
          tune:
            'D5 - - - A#4 - G4 - A4 - A#4 - D5 - - - C5 - A#4 - A4 - F#4 - A4 - - - - - . . ' +
            'D#5 - - D5 C5 - G4 - A#4 - - A4 G4 - D4 - G4 - A#4 - A4 - G4 - F#4 - - - D4 - - .',
        },
        { voice: 'strings', gain: 0.13, hold: true },
        { voice: 'harp', gain: 0.2, pattern: '02120212', octave: 1, pan: 0.3 },
        { voice: 'bass', gain: 0.28, pattern: 'r...f...', octave: -1 },
        ...hands(0.17),
      ],
    },
  },
};

/** O Mar de Areia: ninguém do lado. */
const dunes: Score = {
  bpm: 56,
  bar: 8,
  form: 'IABA',
  sections: {
    I: {
      chords: c(D, D),
      parts: [
        { voice: 'drone', gain: 0.32, pattern: 'r...............', octave: -1 },
        { voice: 'harp', gain: 0.15, pattern: '......0.........', octave: 1, pan: 0.4 },
      ],
    },
    A: {
      chords: c(D, DS, D, GM, D, CM, DS, D),
      parts: [
        {
          voice: 'flute',
          gain: 0.2,
          tune:
            'A4 - - - - - A#4 A4 G4 - - - F#4 - - - D4 - - - - - . . . . . . A4 - A#4 - ' +
            'D5 - - - - - C5 - A#4 - - A4 G4 - - - G4 - - A4 A#4 - G4 - F#4 - - - - - . .',
        },
        { voice: 'drone', gain: 0.26, pattern: 'r...............', octave: -1 },
        { voice: 'strings', gain: 0.1, hold: true },
      ],
    },
    B: {
      chords: c(GM, D, DS, D),
      parts: [
        {
          voice: 'cello',
          gain: 0.28,
          tune: 'D4 - - - A#3 - G3 - A3 - - - - - F#3 - G3 - - A#3 A3 - G3 - F#3 - - - D3 - - .',
        },
        { voice: 'drone', gain: 0.24, pattern: 'r...............', octave: -1 },
        { voice: 'drum', gain: 0.1, hits: 'X.....x.........' },
      ],
    },
  },
};

/** A mina: a música tem coração, e ele não é seu. */
const mine: Score = {
  bpm: 60,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c(CM, CM, AM, CM),
      parts: [
        { voice: 'heart', gain: 0.52, hits: 'X.......' },
        { voice: 'drone', gain: 0.3, pattern: 'r...............', octave: -1 },
        { voice: 'marimba', gain: 0.15, pattern: '...2......1.....', octave: 1, pan: 0.45 },
        { voice: 'snap', gain: 0.07, hits: '....x.......x...', pan: -0.5 },
      ],
    },
    B: {
      chords: c(CM, GM, AM, CM),
      parts: [
        { voice: 'heart', gain: 0.52, hits: 'X.......' },
        {
          voice: 'cello',
          gain: 0.27,
          tune: 'C4 - - - D#4 - D4 - A#3 - - - G3 - - - A3 - C4 - D#4 - - D4 C4 - - - - - . .',
        },
        { voice: 'drone', gain: 0.24, pattern: 'r...............', octave: -1 },
        { voice: 'strings', gain: 0.12, hold: true },
      ],
    },
  },
};

const gears: readonly Part[] = [
  { voice: 'taiko', gain: 0.34, hits: 'X.xxX.xx' },
  { voice: 'drum', gain: 0.27, hits: '..X...Xx' },
  { voice: 'snap', gain: 0.13, hits: 'xxxxxxxx', pan: 0.3 },
  { voice: 'bass', gain: 0.3, pattern: 'rrrrrrrf', octave: -1 },
  { voice: 'stabs', gain: 0.4, pattern: 'r.r1r.r2', pan: -0.2 },
];

/** A fuga: uma engrenagem que não cansa, e a gente cansa. */
const chase: Score = {
  bpm: 176,
  bar: 8,
  form: 'IAAB',
  sections: {
    I: { chords: c(CM, CM), parts: gears },
    A: {
      chords: c(CM, CM, AS, GM, CM, CM, AM, GM),
      parts: [
        {
          voice: 'brass',
          gain: 0.27,
          tune:
            'C3 - - C3 D#3 - C3 - G3 - - F3 D#3 - - - D3 - - D3 F3 - A#3 - A3 - G3 - D3 - - . ' +
            'C3 - - C3 D#3 - C3 - G3 - - G3 A#3 - - - A3 - - C4 D#4 - C4 - B3 - - - G3 - - .',
        },
        { voice: 'fiddle', gain: 0.17, pattern: '01210121', octave: 1, pan: 0.35 },
        ...gears,
      ],
    },
    B: {
      chords: c(AS, AS, CM, CM, AM, AM, GM, GM),
      parts: [
        {
          voice: 'strings',
          gain: 0.3,
          tune:
            'F5 - - - D5 - A#4 - D5 - - - F5 - - - D#5 - - - C5 - G4 - C5 - - - D#5 - - - ' +
            'D#5 - - D5 C5 - A4 - C5 - - - D#5 - - - D5 - - - B4 - - - G4 - - - - - - .',
        },
        { voice: 'choir', gain: 0.24, hold: true },
        ...gears,
      ],
    },
  },
};

const FM = 'F#2 A2 C#3';
const [ED, DD, BM2, CS] = ['E3 G#3 B3', 'D3 F#3 A3', 'B2 D3 F#3', 'C#3 F3 G#3'];
const blades: readonly Part[] = [
  { voice: 'stabs', gain: 0.36, pattern: 'r.rfr.1r', pan: -0.25 },
  { voice: 'drum', gain: 0.25, hits: 'X..X..X.' },
  { voice: 'shaker', gain: 0.08, hits: 'x.xxx.xx' },
  { voice: 'bass', gain: 0.27, pattern: 'r..r..f.', octave: -1 },
  { voice: 'taiko', gain: 0.27, hits: 'X.....x.', heat: 1 },
];

/** Vésper: o tema da Estrela, em outra pessoa. Mais rápido e mais sozinho. */
const vesper: Score = {
  bpm: 152,
  bar: 8,
  form: 'IABA',
  sections: {
    I: { chords: c(FM, FM), parts: blades },
    A: {
      chords: c(FM, DD, ED, FM, FM, DD, BM2, CS),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.25,
          pan: 0.15,
          tune:
            'F#4 - - A4 C#5 - - - C#5 - - B4 A4 - - - E5 - - C#5 B4 - G#4 - A4 - - - F#4 - - - ' +
            'F#4 - - A4 C#5 - - - F#5 - - E5 D5 - C#5 - D5 - - C#5 B4 - A4 - G#4 - - - F4 - - .',
        },
        { voice: 'strings', gain: 0.14, hold: true },
        { voice: 'harp', gain: 0.17, pattern: '01210121', octave: 1, heat: 1, pan: -0.35 },
        ...blades,
      ],
    },
    B: {
      chords: c(DD, ED, FM, FM, DD, ED, CS, CS),
      parts: [
        {
          voice: 'cello',
          gain: 0.3,
          tune:
            'A4 - - - F#4 - D4 - B4 - - - G#4 - E4 - C#5 - - B4 A4 - F#4 - C#4 - - - - - . . ' +
            'A4 - - - F#4 - D4 - B4 - - - G#4 - E4 - G#4 - - A4 G#4 - F4 - C#4 - - - - - - .',
        },
        { voice: 'choir', gain: 0.18, hold: true, heat: 1 },
        ...blades,
      ],
    },
  },
};

/** Uma tarde à toa: nada de ruim acontece aqui. */
const afternoon: Score = {
  bpm: 112,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(
        'G3 B3 D4',
        'C3 E3 G3',
        'G3 B3 D4',
        'D3 F#3 A3',
        'E3 G3 B3',
        'C3 E3 G3',
        'A2 C3 E3',
        'D3 F#3 A3',
      ),
      parts: [
        {
          voice: 'flute',
          gain: 0.2,
          tune:
            'D5 - B4 G4 - B4 C5 - E5 G5 - E5 D5 - - B4 - G4 A4 - - - - - ' +
            'E5 - D5 B4 - G4 C5 - D5 E5 - C5 A4 - B4 C5 - E5 D5 - - - - .',
        },
        { voice: 'marimba', gain: 0.25, pattern: '0.21.2', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.27, pattern: 'r..f..', octave: -1 },
        { voice: 'shaker', gain: 0.06, hits: 'x.xx.x' },
        { voice: 'snap', gain: 0.09, hits: '...x..' },
      ],
    },
    B: {
      chords: c(
        'C3 E3 G3',
        'D3 F#3 A3',
        'B2 D3 F#3',
        'E3 G3 B3',
        'C3 E3 G3',
        'D3 F#3 A3',
        'G3 B3 D4',
        'G3 B3 D4',
      ),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.17,
          pan: 0.2,
          tune:
            'E5 - G5 E5 - C5 D5 - F#5 A5 - F#5 F#5 - D5 B4 - D5 E5 - - G4 - - ' +
            'E5 - G5 C6 - G5 A5 - F#5 D5 - A4 B4 - D5 G5 - D5 G5 - - - - .',
        },
        { voice: 'harp', gain: 0.24, pattern: '0.12.1', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.27, pattern: 'r..f..', octave: -1 },
        { voice: 'drum', gain: 0.13, hits: 'x..x.x' },
      ],
    },
  },
};

const [EM, FN, B7, AMI, CJ] = ['E3 G3 B3', 'F3 A3 C4', 'B2 D#3 F#3', 'A2 C3 E3', 'C3 E3 G3'];
/** Oom-pá-pá de quem mastiga: o prato bate no tempo dois. */
const chewing: readonly Part[] = [
  { voice: 'bass', gain: 0.32, pattern: 'r.....', octave: -1 },
  { voice: 'marimba', gain: 0.2, pattern: '..1.2.', pan: -0.3 },
  { voice: 'taiko', gain: 0.32, hits: 'X.....' },
  { voice: 'snap', gain: 0.1, hits: '..x.x.', pan: 0.35 },
  { voice: 'drum', gain: 0.22, hits: 'x..xxx', heat: 1 },
  { voice: 'cello', gain: 0.2, pattern: 'rrfrrf', octave: -1, heat: 2 },
  { voice: 'taiko', gain: 0.4, hits: '..X.XX', heat: 2 },
];

/** Uma valsa de jantar, bonita e com fome. No fim, sobra só a caixinha. */
const banquet: Score = {
  bpm: 168,
  bar: 6,
  form: 'IABAC',
  sections: {
    I: { chords: c(EM, FN), parts: chewing },
    A: {
      chords: c(EM, EM, FN, EM, AMI, FN, B7, EM),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.2,
          pan: 0.2,
          tune:
            'B4 - E5 - G5 - F#5 - E5 - B4 - C5 - F5 - A5 - G5 - - - E5 - ' +
            'C5 - E5 - A5 - G#5 - A5 - F5 - F#5 - D#5 - B4 - E5 - - - - .',
        },
        {
          voice: 'fiddle',
          gain: 0.17,
          heat: 1,
          tune:
            'B4 - E5 - G5 - F#5 - E5 - B4 - C5 - F5 - A5 - G5 - - - E5 - ' +
            'C5 - E5 - A5 - G#5 - A5 - F5 - F#5 - D#5 - B4 - E5 - - - - .',
        },
        ...chewing,
      ],
    },
    B: {
      chords: c(AMI, EM, FN, CJ, AMI, EM, B7, B7),
      parts: [
        {
          voice: 'cello',
          gain: 0.3,
          tune:
            'A4 - - - C5 - B4 - G4 - E4 - F4 - - - A4 - G4 - - - - - ' +
            'E4 - A4 - C5 - B4 - - - G4 - F#4 - - - A4 - D#4 - - - - .',
        },
        { voice: 'harp', gain: 0.17, pattern: '0.1.2.', octave: 1, pan: -0.35 },
        { voice: 'choir', gain: 0.2, hold: true, heat: 1 },
        ...chewing,
      ],
    },
    C: {
      chords: c(FN, EM, FN, EM, B7, B7),
      parts: [
        { voice: 'choir', gain: 0.24, hold: true },
        {
          voice: 'musicbox',
          gain: 0.17,
          tune: 'A5 - - F5 - - G5 - - E5 - - A5 - - F5 - - G5 - - E5 - - F#5 - - D#5 - - B4 - - - - .',
        },
        ...chewing,
      ],
    },
  },
};

/** Passos de gigante. Cada farpa que sai acrescenta alguém à orquestra. */
const steps: readonly Part[] = [
  { voice: 'taiko', gain: 0.46, hits: 'X.....x.' },
  { voice: 'drone', gain: 0.2, pattern: 'r...............', octave: -1 },
  { voice: 'cello', gain: 0.26, pattern: 'r.rrr.r.', octave: 0 },
  { voice: 'drum', gain: 0.2, hits: '..x..xxx', heat: 1 },
  { voice: 'stabs', gain: 0.24, pattern: 'r..r..r.', heat: 2, pan: -0.25 },
  { voice: 'shaker', gain: 0.07, hits: 'xxxxxxxx', heat: 2 },
];

const giant: Score = {
  bpm: 132,
  bar: 8,
  form: 'IABA',
  sections: {
    I: { chords: c(CM, CM), parts: steps },
    A: {
      chords: c(CM, CM, 'G#2 C3 D#3', AS, CM, 'F2 G#2 C3', GM, 'G2 B2 D3'),
      parts: [
        {
          voice: 'brass',
          gain: 0.27,
          tune:
            'C4 - - - G4 - - - D#4 - - D4 C4 - - - C4 - - - G#4 - - - G4 - F4 - D4 - - - ' +
            'C4 - - - G4 - - - C5 - - A#4 G#4 - - - G4 - - - D4 - F4 - G4 - - - - - - .',
        },
        { voice: 'choir', gain: 0.22, hold: true, heat: 1 },
        ...steps,
      ],
    },
    B: {
      chords: c('G#2 C3 D#3', AS, CM, CM, 'G#2 C3 D#3', AS, 'G2 B2 D3', 'G2 B2 D3'),
      parts: [
        {
          voice: 'strings',
          gain: 0.3,
          tune:
            'D#5 - - - C5 - D#5 - F5 - - - D5 - A#4 - G5 - - - D#5 - C5 - G4 - - - - - - . ' +
            'G#5 - - - G5 - D#5 - F5 - - - D5 - F5 - G5 - - - F5 - D5 - B4 - - - - - - .',
        },
        { voice: 'choir', gain: 0.26, hold: true },
        ...steps,
      ],
    },
  },
};

const [C1, G1, A1, F1] = ['C3 E3 G3', 'G2 B2 D3', 'A2 C3 E3', 'F2 A2 C3'];
/** A primeira chuva em cem anos: palmas, rabeca e gente que não sabe dançar. */
const rain: Score = {
  bpm: 168,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(C1, G1, A1, F1, C1, G1, F1, G1),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.22,
          pan: 0.15,
          tune:
            'E5 F5 G5 G5 - E5 D5 E5 D5 B4 - G4 C5 D5 E5 E5 - C5 A4 C5 F5 E5 - D5 ' +
            'E5 F5 G5 C6 - G5 B5 A5 G5 D5 - G5 A5 G5 F5 E5 - C5 D5 - B4 G4 - .',
        },
        { voice: 'harp', gain: 0.22, pattern: '012121', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.3, pattern: 'r..f..', octave: -1 },
        { voice: 'drum', gain: 0.24, hits: 'X..x.x' },
        { voice: 'snap', gain: 0.14, hits: '...x..' },
        { voice: 'shaker', gain: 0.08, hits: 'x.xx.x' },
      ],
    },
    B: {
      chords: c(F1, C1, G1, A1, F1, C1, G1, C1),
      parts: [
        {
          voice: 'flute',
          gain: 0.22,
          tune:
            'A5 - F5 C5 - F5 G5 - E5 C5 - E5 D5 - G5 B5 - G5 A5 - - E5 - - ' +
            'A5 - F5 C6 - A5 G5 - E5 C5 - E5 D5 E5 F5 G5 - B4 C5 - - - - .',
        },
        { voice: 'marimba', gain: 0.24, pattern: '0.12.1', octave: 1, pan: -0.3 },
        { voice: 'choir', gain: 0.14, hold: true },
        { voice: 'bass', gain: 0.3, pattern: 'r..f..', octave: -1 },
        { voice: 'drum', gain: 0.26, hits: 'X.xx.x' },
        { voice: 'snap', gain: 0.15, hits: '...x..' },
      ],
    },
  },
};

export const chapterThree = {
  giant,
  rain,
  banquet,
  ambarra,
  dunes,
  mine,
  chase,
  vesper,
  afternoon,
} satisfies Record<string, Score>;
