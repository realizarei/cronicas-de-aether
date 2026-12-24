import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [CM, FM, G, AB, EB, BB] = [
  'C3 D#3 G3',
  'F2 G#2 C3',
  'G2 B2 D3',
  'G#2 C3 D#3',
  'D#3 G3 A#3',
  'A#2 D3 F3',
];

/** A estrada das máscaras: quase nada, e alguém respirando junto. */
const shadowRoad: Score = {
  bpm: 60,
  bar: 8,
  form: 'AAB',
  sections: {
    A: {
      chords: c(CM, AB, FM, G),
      parts: [
        { voice: 'drone', gain: 0.1, hold: [0] },
        { voice: 'piano', gain: 0.13, pattern: '0..1..2.', octave: 1, pan: -0.2 },
        {
          voice: 'flute',
          gain: 0.12,
          tune: 'G5 - - - - - D#5 - C5 - - - D#5 - - - F5 - - - G#5 - G5 - D5 - - - - - . .',
        },
      ],
    },
    B: {
      chords: c(EB, BB, AB, G),
      parts: [
        { voice: 'strings', gain: 0.1, hold: true },
        { voice: 'harp', gain: 0.12, pattern: '0.1.2.1.', octave: 1 },
        {
          voice: 'musicbox',
          gain: 0.12,
          octave: 1,
          tune: 'A#4 - - - G4 - - - F4 - - - D4 - - - D#4 - - - C5 - - - B4 - - - - - . .',
        },
      ],
    },
  },
};

const DANCE =
  'G5 - - D#5 - C5 G5 - - D#5 - C5 G#5 - - F5 - C5 G#5 - - - - - ' +
  'F5 - - D5 - B4 F5 - - D5 - B4 G5 - - D#5 - C5 G5 - - - - -';

/** O baile que não termina. */
const ball: Score = {
  bpm: 107,
  bar: 6,
  form: 'AAB',
  sections: {
    A: {
      chords: c(CM, CM, FM, FM, G, G, CM, CM),
      parts: [
        { voice: 'bass', gain: 0.22, pattern: 'r.....' },
        { voice: 'harp', gain: 0.13, pattern: '..1.2.', octave: 1, pan: -0.3 },
        { voice: 'musicbox', gain: 0.15, octave: 1, tune: DANCE, pan: 0.2 },
        { voice: 'strings', gain: 0.07, hold: true },
      ],
    },
    B: {
      chords: c(AB, EB, BB, EB, AB, FM, G, G),
      parts: [
        { voice: 'bass', gain: 0.22, pattern: 'r.....' },
        { voice: 'piano', gain: 0.12, pattern: '..1.2.', octave: 1, pan: -0.3 },
        {
          voice: 'fiddle',
          gain: 0.15,
          tune:
            'C6 - - G#5 - D#5 A#5 - - G5 - D#5 F5 - - A#5 - D6 D#6 - - - - - ' +
            'C6 - - G#5 - C6 G#5 - - F5 - G#5 G5 - - B5 - D6 G5 - - - - .',
        },
      ],
    },
  },
};

/** Morvan: a mesma valsa, com dentes. O primeiro tempo é sempre o mais forte. */
const waltz: Score = {
  bpm: 107,
  bar: 6,
  form: 'AB',
  sections: {
    A: {
      chords: c(CM, CM, FM, FM, G, G, CM, CM),
      parts: [
        { voice: 'taiko', gain: 0.48, hits: 'X.....' },
        { voice: 'cello', gain: 0.28, pattern: 'r.f.f.' },
        { voice: 'fiddle', gain: 0.18, tune: DANCE },
        { voice: 'harp', gain: 0.12, pattern: '.11.22', octave: 1, pan: -0.3 },
        { voice: 'snap', gain: 0.14, hits: '..x.x.', heat: 1 },
        { voice: 'choir', gain: 0.16, hold: true, octave: 1, heat: 1 },
        { voice: 'heart', gain: 0.4, hits: 'X.x...', heat: 2 },
      ],
    },
    B: {
      chords: c(AB, EB, BB, G, AB, FM, G, G),
      parts: [
        { voice: 'taiko', gain: 0.5, hits: 'X..x..' },
        { voice: 'cello', gain: 0.28, pattern: 'rrf1fr' },
        {
          voice: 'strings',
          gain: 0.23,
          tune:
            'C6 - G#5 D#5 - C6 A#5 - G5 D#5 - A#5 F5 - D6 A#5 - F5 B5 - G5 D5 - . ' +
            'G#5 - C6 D#6 - C6 G#5 - F5 C5 - G#5 G5 - B5 D6 - F6 D6 - B5 G5 - .',
        },
        { voice: 'stabs', gain: 0.18, pattern: 'r.....', octave: 1, heat: 1 },
        { voice: 'brass', gain: 0.15, pattern: 'r.....f.....', heat: 2 },
      ],
    },
  },
};

/** O castelo cai. */
const ruin: Score = {
  bpm: 172,
  bar: 8,
  form: 'AB',
  sections: {
    A: {
      chords: c(CM, CM, AB, G, CM, FM, G, G),
      parts: [
        { voice: 'cello', gain: 0.3, pattern: 'rrrrfrrr' },
        { voice: 'taiko', gain: 0.5, hits: 'X.XX.XX.' },
        {
          voice: 'strings',
          gain: 0.22,
          tune:
            'C5 - D#5 - G5 - - - F#5 - G5 - D#5 - C5 - G#5 - - - G5 - D#5 - D5 - - - B4 - - - ' +
            'C5 - D#5 - G5 - C6 - G#5 - F5 - C5 - F5 - G5 - B5 - D6 - B5 - G5 - - - - - . .',
        },
        { voice: 'choir', gain: 0.17, hold: true, octave: 1 },
      ],
    },
    B: {
      chords: c(FM, CM, G, CM, AB, EB, G, G),
      parts: [
        { voice: 'cello', gain: 0.3, pattern: 'rrfrrrfr' },
        { voice: 'taiko', gain: 0.5, hits: 'X..X.XXX' },
        {
          voice: 'brass',
          gain: 0.2,
          tune:
            'G#5 - - - F5 - - - G5 - - - D#5 - - - F5 - D5 - B4 - D5 - D#5 - - - C5 - - - ' +
            'D#5 - - - G#5 - - - G5 - - - A#5 - - - B5 - - - G5 - - - D6 - - - - - . .',
        },
        { voice: 'shaker', gain: 0.1, hits: 'xxxxxxxx' },
      ],
    },
  },
};

export const chapterFifteen = { shadowRoad, ball, waltz, ruin } satisfies Record<string, Score>;
