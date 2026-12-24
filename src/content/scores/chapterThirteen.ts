import type { Score } from './types';

const c = (...chords: string[]) => chords.join(' | ');
const [AM, DM, E, F, G, C] = [
  'A2 C3 E3',
  'D3 F3 A3',
  'E3 G#3 B3',
  'F2 A2 C3',
  'G2 B2 D3',
  'C3 E3 G3',
];

/** Ossália: um carnaval em tom menor, para dançar com quem já foi. */
const carnival: Score = {
  bpm: 126,
  bar: 8,
  form: 'AABA',
  sections: {
    A: {
      chords: c(AM, AM, DM, AM, E, E, AM, AM),
      parts: [
        { voice: 'bass', gain: 0.26, pattern: 'r..rf.r.' },
        { voice: 'marimba', gain: 0.15, pattern: '.12..12.', octave: 1, pan: -0.35 },
        {
          voice: 'brass',
          gain: 0.15,
          octave: 1,
          pan: 0.2,
          tune:
            'E4 - A4 - C5 - B4 A4 E5 - - - C5 - A4 - F5 - E5 - D5 - F5 - E5 - - - - - . . ' +
            'E5 - D5 - B4 - G#4 - B4 - D5 - C5 - B4 - A4 - C5 - E5 - C5 - A4 - - - - - . .',
        },
        { voice: 'drum', gain: 0.3, hits: 'X..x..X.' },
        { voice: 'shaker', gain: 0.09, hits: 'x.xxx.xx' },
      ],
    },
    B: {
      chords: c(F, C, G, C, F, C, E, E),
      parts: [
        { voice: 'bass', gain: 0.26, pattern: 'r..rf.r.' },
        { voice: 'harp', gain: 0.13, pattern: '0.121.2.', octave: 1, pan: -0.3 },
        {
          voice: 'fiddle',
          gain: 0.16,
          tune:
            'A4 - C5 - F5 - E5 C5 G5 - - - E5 - C5 - D5 - B4 - G4 - B4 - C5 - - - E5 - - - ' +
            'F5 - E5 - C5 - A4 - G4 - C5 - E5 - G5 - G#5 - E5 - B4 - D5 - E5 - - - - - . .',
        },
        { voice: 'drum', gain: 0.3, hits: 'X..x..X.' },
        { voice: 'snap', gain: 0.13, hits: '..x...x.', pan: 0.3 },
        { voice: 'choir', gain: 0.08, hold: true },
      ],
    },
  },
};

/** A Morte Atrasada: a mesma festa, correndo. */
const reaper: Score = {
  bpm: 164,
  bar: 8,
  form: 'ABAB',
  sections: {
    A: {
      chords: c(AM, AM, F, E, AM, DM, E, E),
      parts: [
        { voice: 'cello', gain: 0.27, pattern: 'rrfrrrfr' },
        { voice: 'marimba', gain: 0.17, pattern: '0.12.12.', octave: 1, pan: -0.3 },
        {
          voice: 'fiddle',
          gain: 0.18,
          tune:
            'A5 - G#5 A5 C6 - A5 - E5 - F5 E5 D5 - C5 - F5 - A5 - C6 - A5 - B5 - G#5 - E5 - - - ' +
            'A5 - C6 A5 E5 - A5 - D5 - F5 - A5 - F5 - E5 - G#5 - B5 - D6 - B5 - G#5 - E5 - . .',
        },
        { voice: 'taiko', gain: 0.4, hits: 'X..X..X.' },
        { voice: 'shaker', gain: 0.09, hits: 'xxxxxxxx' },
        { voice: 'choir', gain: 0.15, hold: true, octave: 1, heat: 1 },
        { voice: 'musicbox', gain: 0.12, pattern: '2...1...', octave: 2, heat: 2 },
      ],
    },
    B: {
      chords: c(DM, AM, E, AM, F, C, E, E),
      parts: [
        { voice: 'cello', gain: 0.27, pattern: 'r.rrf.rr' },
        {
          voice: 'brass',
          gain: 0.17,
          tune:
            'D5 - - F5 - - A5 - E5 - - - C5 - - - B4 - - D5 - - G#5 - A5 - - - - - . . ' +
            'C6 - - A5 - - F5 - G5 - - - E5 - - - E5 - G#5 - B5 - - - G#5 - - - - - . .',
        },
        { voice: 'taiko', gain: 0.42, hits: 'X..X.XX.' },
        { voice: 'snap', gain: 0.15, hits: '..x..x.x', pan: 0.3 },
        { voice: 'stabs', gain: 0.17, pattern: 'r..r..r.', octave: 1, heat: 1 },
      ],
    },
  },
};

export const chapterThirteen = { carnival, reaper } satisfies Record<string, Score>;
