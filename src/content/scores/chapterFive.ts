import type { Part, Score } from './types';

/** Aurora, a mesma melodia de sempre, onde quase nenhuma nota cai no lugar. */
const c = (...chords: string[]) => chords.join(' | ');
const [GM, EB, CM, DM, BB, AB] = [
  'G2 A#2 D3',
  'D#2 G2 A#2',
  'C3 D#3 G3',
  'D3 F3 A3',
  'A#2 D3 F3',
  'G#2 C3 D#3',
];

/** A música da vila, lenta e desafinada, com o fogo por baixo. */
const burning: Score = {
  bpm: 58,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c(GM, CM, GM, DM, EB, CM, 'D3 F#3 A3', GM),
      parts: [
        {
          voice: 'musicbox',
          gain: 0.2,
          tune:
            'D5 - - A#4 G4 - A#4 - D#5 - - D5 C5 - G4 - A#4 - - A4 G4 - D4 - F4 - - - E4 - - - ' +
            'D#5 - - D5 A#4 - G4 - C5 - - A#4 G#4 - G4 - F#4 - A4 - C5 - A4 - G4 - - - - - . .',
        },
        { voice: 'drone', gain: 0.3, pattern: 'r...............', octave: -1 },
        { voice: 'strings', gain: 0.14, hold: true },
        { voice: 'heart', gain: 0.34, hits: 'x.......' },
      ],
    },
    B: {
      chords: c(EB, BB, CM, GM, AB, EB, 'D3 F#3 A3', 'D3 F#3 A3'),
      parts: [
        {
          voice: 'cello',
          gain: 0.3,
          tune:
            'G4 - - - A#4 - G4 - F4 - - - D4 - - - D#4 - - - G4 - D#4 - D4 - - - - - - . ' +
            'C5 - - - G#4 - D#4 - G4 - - - A#4 - - - A4 - - - F#4 - D4 - D4 - - - - - . .',
        },
        { voice: 'choir', gain: 0.2, hold: true },
        { voice: 'drone', gain: 0.3, pattern: 'r...............', octave: -1 },
        { voice: 'heart', gain: 0.38, hits: 'x...x...' },
      ],
    },
  },
};

const claws: readonly Part[] = [
  { voice: 'taiko', gain: 0.48, hits: 'X..X..X.' },
  { voice: 'heart', gain: 0.5, hits: 'X...X...' },
  { voice: 'cello', gain: 0.3, pattern: 'rrfrr1rf' },
  { voice: 'drum', gain: 0.22, hits: 'x.xxx.xx', heat: 1 },
  { voice: 'stabs', gain: 0.3, pattern: 'r..r..f.', octave: 1, heat: 1, pan: -0.25 },
];

/** Agora a barra desce de verdade. No fim, sobra a caixinha de música dele. */
const hunger: Score = {
  bpm: 164,
  bar: 8,
  form: 'IABA',
  sections: {
    I: { chords: c('D2 A2 D#3', 'D2 G#2 D3'), parts: claws },
    A: {
      chords: c(
        'D2 F2 A2',
        'D2 F2 A2',
        'D#2 G2 A#2',
        'D2 F2 A2',
        'A#1 D2 F2',
        'G2 A#2 D3',
        'A2 C#3 E3',
        'D2 F2 A2',
      ),
      parts: [
        {
          voice: 'brass',
          gain: 0.27,
          tune:
            'D3 - - F3 A3 - - - G#3 - - A3 F3 - D3 - D#3 - - G3 A#3 - - - A3 - - - F3 - - . ' +
            'F3 - - A#3 D4 - - - D4 - A#3 - G3 - - - C#4 - - - E4 - C#4 - D4 - - - - - - .',
          until: 1,
        },
        { voice: 'choir', gain: 0.26, hold: true, octave: 1 },
        ...claws,
        {
          voice: 'musicbox',
          gain: 0.2,
          heat: 2,
          tune:
            'D5 - - F5 - - G#5 - - - - - D5 - - - D#5 - - G5 - - A#5 - - - - - A5 - - . ' +
            'D5 - - F5 - - G5 - - - - - D5 - - - C#5 - - E5 - - G5 - F5 - - - - - . .',
        },
      ],
    },
    B: {
      chords: c(
        'A#1 D2 F2',
        'C2 E2 G2',
        'D2 F2 A2',
        'D2 F2 A2',
        'A#1 D2 F2',
        'G2 A#2 D3',
        'A2 C#3 E3',
        'A2 C#3 E3',
      ),
      parts: [
        {
          voice: 'strings',
          gain: 0.3,
          tune:
            'F5 - - - D5 - A#4 - G5 - - - E5 - C5 - A5 - - - F5 - D5 - A5 - G5 - F5 - E5 - ' +
            'D5 - - - F5 - A#5 - A#5 - A5 - G5 - D5 - E5 - - - C#5 - E5 - A5 - - - - - - .',
        },
        { voice: 'choir', gain: 0.3, hold: true, octave: 1 },
        ...claws,
      ],
    },
  },
};

/** De manhã, só cinza. */
const ashes: Score = {
  bpm: 60,
  bar: 8,
  form: 'A',
  sections: {
    A: {
      chords: c(GM, EB, CM, 'D3 F#3 A3', GM, EB, 'C3 D#3 G3', 'G2 B2 D3'),
      parts: [
        {
          voice: 'cello',
          gain: 0.3,
          tune:
            'D4 - - - G4 - A#4 - A#4 - - A4 G4 - - - D#4 - - - G4 - C5 - A4 - - - - - - . ' +
            'D5 - - - A#4 - G4 - A#4 - - - G4 - D#4 - C4 - D#4 - G4 - F4 - D4 - - - - - - .',
        },
        { voice: 'harp', gain: 0.17, pattern: '0...1...2...1...', octave: 1, pan: -0.25 },
        { voice: 'strings', gain: 0.09, hold: true },
      ],
    },
  },
};

export const chapterFive = { burning, hunger, ashes } satisfies Record<string, Score>;
