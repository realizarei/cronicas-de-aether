import type { Part, Score } from './types';

/**
 * As músicas do capítulo 1. Quase todas escondem o mesmo tema, o da Estrela: três notas que
 * sobem o acorde. De dia ele é alegre, à noite é triste, e na sombra vem torto.
 */

const DM = 'D3 F3 A3';
const AS = 'A#2 D3 F3';
const F = 'F3 A3 C4';
const C = 'C3 E3 G3';
const GM = 'G2 A#2 D3';
const A = 'A2 C#3 E3';
const AM = 'A2 C3 E3';
const EM = 'E3 G3 B3';
const G = 'G3 B3 D4';
const D = 'D3 F#3 A3';
const BM = 'B2 D3 F#3';
const B = 'B2 D#3 F#3';
const c = (...chords: string[]) => chords.join(' | ');

const STAR =
  'D4 - - - F4 - A4 - A4 - - G4 F4 - - - C5 - - - A4 - F4 - G4 - - - - - E4 F4 ' +
  'D4 - - - F4 - A4 - D5 - - C5 A#4 - A4 - A#4 - - A4 G4 - F4 - E4 - - - C#4 - - -';
const STAR_CHORDS = c(DM, AS, F, C, DM, AS, GM, A);
const STAR_RISE =
  'F5 - - D5 A#4 - D5 - E5 - - C5 G4 - C5 - D5 - - E5 F5 - - - A5 - - G5 F5 - E5 - ' +
  'D5 - - - A#4 - G4 - F5 - - E5 D5 - A#4 - C#5 - - - E5 - - - A4 - - - - - - .';
const RISE_CHORDS = c(AS, C, DM, DM, GM, AS, A, A);

const title: Score = {
  bpm: 66,
  bar: 8,
  form: 'IABAC',
  sections: {
    I: {
      chords: c(DM, DM, AS, A),
      parts: [
        { voice: 'drone', gain: 0.26, pattern: 'r...............', octave: -1 },
        { voice: 'piano', gain: 0.24, pattern: '0.2.1.2.', octave: 1, pan: -0.2 },
      ],
    },
    A: {
      chords: STAR_CHORDS,
      parts: [
        { voice: 'cello', gain: 0.36, tune: STAR },
        { voice: 'piano', gain: 0.22, pattern: '0.2.1.2.', octave: 1, pan: -0.25 },
        { voice: 'strings', gain: 0.17, hold: true },
        { voice: 'bass', gain: 0.24, pattern: 'r.......', octave: -1 },
      ],
    },
    B: {
      chords: RISE_CHORDS,
      parts: [
        { voice: 'fiddle', gain: 0.2, tune: STAR_RISE, pan: 0.2 },
        { voice: 'choir', gain: 0.24, hold: true },
        { voice: 'strings', gain: 0.24, hold: true },
        { voice: 'harp', gain: 0.17, pattern: '01210121', octave: 1, pan: -0.35 },
        { voice: 'bass', gain: 0.32, pattern: 'r...f...', octave: -1 },
        { voice: 'taiko', gain: 0.3, hits: 'X.....x.........' },
      ],
    },
    C: {
      chords: c(DM, AS, GM, A),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.18,
          tune: 'D5 - - - F5 - A5 - - - - - . . . . D5 - - - A#4 - G4 - - - - - . . . .',
        },
        { voice: 'strings', gain: 0.14, hold: true },
      ],
    },
  },
};

const sanctuary: Score = {
  bpm: 54,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c('D3 A3 E4', 'G2 D3 B3', 'E3 B3 G4', 'A2 E3 C#4'),
      parts: [
        { voice: 'choir', gain: 0.34, hold: true },
        { voice: 'drone', gain: 0.12, pattern: 'r...............', octave: -1 },
        { voice: 'musicbox', gain: 0.13, pattern: '2...1.....0.....', octave: 1, pan: 0.3 },
      ],
    },
    B: {
      chords: c('B2 F#3 D4', 'G2 D3 B3', 'D3 A3 F#4', 'A2 E3 C#4'),
      parts: [
        { voice: 'choir', gain: 0.34, hold: true },
        { voice: 'strings', gain: 0.13, hold: true, octave: 1 },
        { voice: 'harp', gain: 0.2, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        {
          voice: 'musicbox',
          gain: 0.16,
          tune: 'D5 - - - F#5 - A5 - - - - - G5 - - - F#5 - - - - - D5 - E5 - - - - - - -',
        },
      ],
    },
  },
};

const DAY =
  'G4 - - - B4 - D5 - D5 - - C5 B4 - A4 - B4 - - - G4 - E4 - E4 - G4 - C5 - B4 - ' +
  'G4 - - - B4 - D5 - F#5 - - E5 D5 - B4 - E5 - D5 - C5 - G4 - A4 - - - - - - .';
const DAY_CHORDS = c(G, D, EM, C, G, BM, C, D);

/** Aurora de manhã: o tema da Estrela, feliz. */
const aurora: Score = {
  bpm: 88,
  bar: 8,
  form: 'IABAD',
  sections: {
    I: {
      chords: c(G, C, G, D),
      parts: [
        { voice: 'harp', gain: 0.32, pattern: '0.1.2.1.', octave: 1, pan: -0.2 },
        { voice: 'shaker', gain: 0.05, hits: '..x...x.' },
      ],
    },
    A: {
      chords: DAY_CHORDS,
      parts: [
        { voice: 'flute', gain: 0.22, tune: DAY, pan: 0.15 },
        { voice: 'harp', gain: 0.28, pattern: '0.1.2.1.', octave: 1, pan: -0.3 },
        { voice: 'bass', gain: 0.28, pattern: 'r...f...', octave: -1 },
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'shaker', gain: 0.05, hits: 'x.x.x.xx' },
      ],
    },
    B: {
      chords: c(C, D, BM, EM, C, G, AM, D),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.17,
          pan: -0.15,
          tune:
            'E5 - - D5 C5 - E5 - F#5 - - E5 D5 - A4 - D5 - - - B4 - F#4 - G4 - - A4 B4 - - - ' +
            'C5 - - B4 C5 - E5 - D5 - - - B4 - G4 - A4 - - B4 C5 - E5 - D5 - - - - - . .',
        },
        { voice: 'harp', gain: 0.26, pattern: '02120212', octave: 1, pan: 0.3 },
        { voice: 'bass', gain: 0.28, pattern: 'r..r..f.', octave: -1 },
        { voice: 'strings', gain: 0.15, hold: true },
        { voice: 'drum', gain: 0.12, hits: 'x...x.x.' },
      ],
    },
    D: {
      chords: c(EM, C, G, D),
      parts: [
        { voice: 'marimba', gain: 0.24, pattern: '0.2.1.2.0.1.2...', octave: 1, pan: 0.25 },
        { voice: 'strings', gain: 0.13, hold: true },
        {
          voice: 'cello',
          gain: 0.2,
          tune: 'B3 - - - - - G3 - E3 - - - G3 - - - D4 - - - - - B3 - A3 - - - - - . .',
        },
      ],
    },
  },
};

const NIGHT =
  'E4 - - - G4 - B4 - B4 - - A4 G4 - - - D5 - - - B4 - G4 - A4 - - - - - F#4 G4 ' +
  'E4 - - - G4 - B4 - E5 - - D5 C5 - B4 - C5 - - B4 A4 - G4 - F#4 - - - D#4 - - -';

/** Aurora de noite, com as luzes acesas: o mesmo tema, com saudade. */
const lanterns: Score = {
  bpm: 68,
  bar: 8,
  form: 'IABC',
  sections: {
    I: {
      chords: c(EM, C, EM, B),
      parts: [
        { voice: 'piano', gain: 0.27, pattern: '0.1.2.1.', octave: 1, pan: -0.15 },
        { voice: 'strings', gain: 0.09, hold: true },
      ],
    },
    A: {
      chords: c(EM, C, G, D, EM, C, AM, B),
      parts: [
        { voice: 'piano', gain: 0.34, tune: NIGHT, octave: 1 },
        { voice: 'piano', gain: 0.19, pattern: '0.2.1.2.', pan: -0.25 },
        { voice: 'strings', gain: 0.13, hold: true },
      ],
    },
    B: {
      chords: c(C, D, BM, EM, C, G, AM, B),
      parts: [
        {
          voice: 'cello',
          gain: 0.32,
          tune:
            'E4 - - D4 C4 - E4 - F#4 - - E4 D4 - A3 - D4 - - - B3 - F#3 - G3 - - A3 B3 - - - ' +
            'C4 - - B3 C4 - E4 - D4 - - - B3 - G3 - A3 - - B3 C4 - E4 - D#4 - - - - - - .',
        },
        { voice: 'harp', gain: 0.21, pattern: '0.1.2.1.', octave: 1, pan: 0.3 },
        { voice: 'strings', gain: 0.17, hold: true },
        { voice: 'bass', gain: 0.24, pattern: 'r.......', octave: -1 },
      ],
    },
    C: {
      chords: c(EM, C, AM, B),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.17,
          tune: 'E5 - - - G5 - B5 - - - - - . . . . C5 - - B4 A4 - G4 - F#4 - - - - - . .',
        },
        { voice: 'strings', gain: 0.12, hold: true },
      ],
    },
  },
};

const JIG_CHORDS = c(DM, C, DM, AM, DM, C, AM, DM);
const JIG =
  'D5 - A4 F4 - A4 C5 - G4 E4 - G4 D5 E5 F5 E5 D5 C5 A4 - - A4 - C5 ' +
  'D5 - A4 F4 - A4 C5 - G4 E4 - G4 A4 C5 E5 D5 C5 A4 D5 - - D5 - -';
const JIG_RISE =
  'F5 - C5 A4 - C5 E5 - C5 G4 - C5 D5 - A#4 G4 A#4 D5 F5 E5 D5 A4 - - ' +
  'F5 - G5 A5 - F5 E5 - F5 G5 - E5 C5 E5 A5 G5 E5 C5 D5 - - D5 - -';
const jigBand: readonly Part[] = [
  { voice: 'harp', gain: 0.28, pattern: '0.21.2', octave: 1, pan: -0.35 },
  { voice: 'bass', gain: 0.36, pattern: 'r..f..', octave: -1 },
  { voice: 'drum', gain: 0.27, hits: 'X.xx.x' },
  { voice: 'snap', gain: 0.13, hits: '...X..' },
  { voice: 'shaker', gain: 0.07, hits: 'x.xx.x' },
];

/** A Festa das Lanternas: todo mundo dançando. */
const party: Score = {
  bpm: 178,
  bar: 6,
  form: 'IAABBCAB',
  sections: {
    I: {
      chords: c(DM, DM, C, DM),
      parts: [
        { voice: 'drum', gain: 0.27, hits: 'X.xx.x' },
        { voice: 'snap', gain: 0.13, hits: '...X..' },
        { voice: 'harp', gain: 0.28, pattern: '0.21.2', octave: 1, pan: -0.35 },
      ],
    },
    A: {
      chords: JIG_CHORDS,
      parts: [{ voice: 'fiddle', gain: 0.23, tune: JIG, pan: 0.15 }, ...jigBand],
    },
    B: {
      chords: c(F, C, GM, DM, F, C, AM, DM),
      parts: [
        { voice: 'fiddle', gain: 0.2, tune: JIG_RISE, pan: 0.2 },
        { voice: 'flute', gain: 0.17, tune: JIG_RISE, octave: 1, pan: -0.2 },
        { voice: 'cello', gain: 0.17, pattern: 'r--f--', pan: -0.1 },
        ...jigBand,
      ],
    },
    C: {
      chords: JIG_CHORDS,
      parts: [
        { voice: 'flute', gain: 0.21, tune: JIG, octave: 1, pan: -0.1 },
        { voice: 'marimba', gain: 0.22, pattern: '0.21.2', octave: 1, pan: 0.3 },
        { voice: 'drum', gain: 0.2, hits: 'X..x..' },
      ],
    },
  },
};

const DS = 'D#3 G3 A#3';
const drive = (gain: number): Part => ({ voice: 'stabs', gain, pattern: 'rrfrr1fr', pan: -0.2 });

/** As gosmas na mesa: a dança da festa, com pressa e com medo. */
const brawl: Score = {
  bpm: 164,
  bar: 8,
  form: 'IAAB',
  sections: {
    I: {
      chords: c(DM, DM),
      parts: [{ voice: 'taiko', gain: 0.26, hits: 'X..x..X.' }, drive(0.34)],
    },
    A: {
      chords: c(DM, DM, AS, C, DM, DM, GM, A),
      parts: [
        {
          voice: 'fiddle',
          gain: 0.28,
          pan: 0.2,
          tune:
            'D5 - A4 F4 A4 - D5 E5 F5 - E5 D5 A4 - - . D5 - A#4 F4 A#4 - D5 F5 E5 - D5 C5 G4 - - . ' +
            'D5 - A4 F4 A4 - D5 E5 F5 - G5 A5 F5 - D5 - G5 - F5 D5 A#4 - D5 - C#5 - E5 - A5 - - .',
        },
        drive(0.36),
        { voice: 'bass', gain: 0.22, pattern: 'r.rr.r.r', octave: -1 },
        { voice: 'taiko', gain: 0.23, hits: 'X..x..X.' },
        { voice: 'drum', gain: 0.3, hits: '..X...Xx' },
        { voice: 'shaker', gain: 0.09, hits: 'x.x.x.xx' },
      ],
    },
    B: {
      chords: c(GM, DM, DS, A, GM, DM, A, A),
      parts: [
        {
          voice: 'brass',
          gain: 0.31,
          tune:
            'G3 - - A#3 D4 - - - A3 - - F3 D3 - - - D#4 - - D4 A#3 - G3 - E3 - A3 - C#4 - - - ' +
            'G3 - - A#3 D4 - G4 - F4 - - D4 A3 - - - C#4 - E4 - A4 - G4 - E4 - C#4 - A3 - - .',
        },
        drive(0.38),
        { voice: 'strings', gain: 0.18, hold: true, octave: 1 },
        { voice: 'bass', gain: 0.22, pattern: 'r.rr.r.r', octave: -1 },
        { voice: 'taiko', gain: 0.26, hits: 'X.xX..X.' },
        { voice: 'drum', gain: 0.3, hits: '..X..xX.' },
      ],
    },
  },
};

const EF = 'E3 F3 B3';
const E5TH = 'E3 B3 E4';

/** A Floresta Sussurrante: quase nada, e alguma coisa respondendo de longe. */
const forest: Score = {
  bpm: 62,
  bar: 8,
  form: 'IABAC',
  sections: {
    I: {
      chords: c(E5TH, E5TH, EF, E5TH),
      parts: [
        { voice: 'drone', gain: 0.34, pattern: 'r...............', octave: -1 },
        {
          voice: 'marimba',
          gain: 0.2,
          pattern: '..0...........1...2.........0...',
          octave: 1,
          pan: 0.45,
        },
      ],
    },
    A: {
      chords: c(EM, EM, 'F3 A3 C4', EM, AM, EM, 'F3 A3 C4', B),
      parts: [
        {
          voice: 'flute',
          gain: 0.17,
          pan: -0.2,
          tune:
            'B4 - - - C5 - B4 - - - - - . . . . A4 - - - G4 - F4 - E4 - - - - - . . ' +
            '. . . . . . . . E5 - - D5 C5 - B4 - A4 - - C5 B4 - - - F#4 - - - D#4 - - .',
        },
        { voice: 'drone', gain: 0.28, pattern: 'r...............', octave: -1 },
        { voice: 'strings', gain: 0.14, hold: true },
        {
          voice: 'marimba',
          gain: 0.18,
          pattern: '0..2............1..0............',
          octave: 1,
          pan: 0.4,
        },
        { voice: 'heart', gain: 0.18, hits: 'X...............' },
      ],
    },
    B: {
      chords: c(AM, EM, C, B, AM, EM, 'F3 A3 C4', B),
      parts: [
        {
          voice: 'cello',
          gain: 0.3,
          tune:
            'A3 - - - C4 - E4 - B3 - - - - - G3 - E3 - - - G3 - C4 - B3 - - - - - . . ' +
            'A3 - - - C4 - E4 - G4 - - F#4 E4 - - - F4 - - E4 C4 - A3 - B3 - - - D#4 - - .',
        },
        { voice: 'choir', gain: 0.17, hold: true },
        { voice: 'strings', gain: 0.13, hold: true },
        { voice: 'taiko', gain: 0.2, hits: 'X.....x.........' },
      ],
    },
    C: {
      chords: c(E5TH, EF, E5TH, EF),
      parts: [
        { voice: 'drone', gain: 0.32, pattern: 'r...............', octave: -1 },
        {
          voice: 'musicbox',
          gain: 0.13,
          tune: 'E5 - - - G5 - B5 - - - - - . . . . E5 - - - G5 - A#5 - - - - - . . . .',
          pan: 0.5,
        },
        { voice: 'choir', gain: 0.12, hold: [2], octave: 1 },
      ],
    },
  },
};

/** A fogueira, e a hora em que ele decide ficar. */
const campfire: Score = {
  bpm: 70,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c(G, D, EM, C, G, BM, C, D),
      parts: [
        { voice: 'harp', gain: 0.32, pattern: '0.1.2.1.', octave: 0 },
        { voice: 'piano', gain: 0.24, tune: DAY, pan: 0.15 },
      ],
    },
    B: {
      chords: c(EM, C, G, D, EM, C, AM, D),
      parts: [
        { voice: 'harp', gain: 0.3, pattern: '0.2.1.2.', octave: 0 },
        { voice: 'cello', gain: 0.26, tune: NIGHT.replace('D#4 - - -', 'D4 - - -') },
        { voice: 'strings', gain: 0.13, hold: true },
      ],
    },
  },
};

/** O Rei Gosma: pesado e ridículo, até deixar de ser engraçado. */
const kingBeat: readonly Part[] = [
  { voice: 'taiko', gain: 0.29, hits: 'X..x..X.' },
  { voice: 'drum', gain: 0.32, hits: '..X...X.' },
  { voice: 'bass', gain: 0.23, pattern: 'rr.rf.rf', octave: -1 },
  { voice: 'shaker', gain: 0.09, hits: 'x.x.x.xx', heat: 1 },
  { voice: 'taiko', gain: 0.21, hits: '..x.x..xX.x.xxxx', heat: 2, pan: 0.3 },
];
const king: Score = {
  bpm: 146,
  bar: 8,
  form: 'IAABAC',
  sections: {
    I: {
      chords: c(DM, DM, DS, DM),
      parts: [drive(0.34), ...kingBeat],
    },
    A: {
      chords: c(DM, DM, DS, DM, GM, DM, A, DM),
      parts: [
        {
          voice: 'brass',
          gain: 0.38,
          tune:
            'D3 - . D3 F3 - D3 - A2 - - - . . . . D#3 - . D#3 G3 - F3 D#3 D3 - - - . . A2 C3 ' +
            'D3 - . G3 A#3 - A3 G3 F3 - D3 - A2 - D3 F3 E3 - . G3 C#4 - A#3 G3 D3 - - - - - . .',
        },
        drive(0.36),
        { voice: 'choir', gain: 0.28, hold: true, heat: 2 },
        { voice: 'fiddle', gain: 0.17, pattern: '2.1.2.0.', octave: 1, heat: 1, pan: 0.35 },
        ...kingBeat,
      ],
    },
    B: {
      chords: c(AS, GM, DS, A, AS, C, DM, A),
      parts: [
        {
          voice: 'strings',
          gain: 0.34,
          tune:
            'F5 - - - D5 - A#4 - D5 - - - A#4 - G4 - G5 - - F5 D#5 - - - C#5 - E5 - A5 - G5 - ' +
            'F5 - - - D5 - F5 - G5 - - - E5 - G5 - A5 - - - F5 - D5 - C#5 - - - - - . .',
        },
        drive(0.36),
        { voice: 'brass', gain: 0.25, hold: [0] },
        { voice: 'choir', gain: 0.3, hold: true, heat: 1 },
        ...kingBeat,
      ],
    },
    C: {
      chords: c(DM, DS, DM, DS),
      parts: [
        {
          voice: 'brass',
          gain: 0.34,
          tune: 'D3 - - - - - G#3 - G3 - - - - - . . D3 - - - - - A3 - A#3 - A3 - G3 - D#3 -',
        },
        { voice: 'heart', gain: 0.5, hits: 'X.......' },
        drive(0.28),
        { voice: 'choir', gain: 0.25, hold: true, heat: 2 },
        { voice: 'taiko', gain: 0.26, hits: 'X.......X...x.xx' },
      ],
    },
  },
};

/** A sombra. Não é música: é um chão que treme, com o tema da Estrela torto lá no fundo. */
const dread: Score = {
  bpm: 46,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c('D2 A2 D#3', 'D2 G#2 D3'),
      parts: [
        { voice: 'drone', gain: 0.36, pattern: 'r...............', octave: -1 },
        { voice: 'drone', gain: 0.42, pattern: '....2...........', octave: 1, pan: 0.5 },
        { voice: 'heart', gain: 0.6, hits: 'X.......' },
      ],
    },
    B: {
      chords: c('D2 A2 D#3', 'D2 G#2 D3'),
      parts: [
        { voice: 'drone', gain: 0.36, pattern: 'r...............', octave: -1 },
        { voice: 'choir', gain: 0.24, hold: [0, 2], octave: 1 },
        { voice: 'musicbox', gain: 0.16, tune: 'D5 - - F5 - - G#5 - - - - - . . . .', pan: -0.4 },
        { voice: 'heart', gain: 0.6, hits: 'X.......' },
      ],
    },
  },
};

export const chapterOne = {
  title,
  sanctuary,
  aurora,
  lanterns,
  party,
  brawl,
  forest,
  campfire,
  king,
  dread,
} satisfies Record<string, Score>;
