/**
 * Músicas do jogo. Cada passo é uma colcheia: uma nota ("D5"), `-` para segurar a anterior
 * ou `.` para silêncio. Os acordes duram um compasso.
 */
export interface Song {
  bpm: number;
  /** Colcheias por compasso: 8 no quatro por quatro, 6 na valsa. */
  bar: number;
  chords: readonly string[];
  /** Notas do acorde tocadas em sequência, pelo número. */
  arp?: { pattern: string; voice: 'pluck' | 'bell' | 'wood'; octave: number; gain: number };
  /** `r` é a nota mais grave do acorde e `f` a quinta. */
  bass?: { pattern: string; gain: number };
  pad?: number;
  melody?: { notes: string; voice: 'pluck' | 'bell' | 'flute'; gain: number };
  /** `x` toca. */
  drums?: { kick?: string; snare?: string; hat?: string };
}

/** A canção de ninar da árvore-mãe. Ela se esconde em outras músicas do reino. */
const LULLABY =
  'D5 - - - F#5 - A5 - - - - - B5 - - - A5 - F#5 - - - - - ' +
  'E5 - - - F#5 - D5 - - - B4 - A4 - - - B4 - D5 - - - - - ' +
  'G5 - - - F#5 - E5 - - - - - F#5 - - - E5 - D5 - - - - - ' +
  'B4 - - - D5 - E5 - - - F#5 - D5 - - - - - . . . . . .';

export const songs = {
  title: {
    bpm: 72,
    bar: 8,
    chords: ['D3 F#3 A3 C#4', 'B2 D3 F#3 A3', 'G2 B2 D3 F#3', 'A2 C#3 E3 A3'],
    pad: 0.1,
    bass: { pattern: 'r.......', gain: 0.2 },
    arp: { pattern: '0.2.3.1.', voice: 'bell', octave: 2, gain: 0.07 },
    melody: {
      notes:
        'F#5 - - A5 - - E5 - D5 - - - - - . . B4 - - D5 - - F#5 - E5 - - - - - . . ' +
        'A5 - - F#5 - - E5 - D5 - - B4 - - . . G5 - - F#5 - - D5 - E5 - - - - - . .',
      voice: 'flute',
      gain: 0.1,
    },
  },
  /** A canção de ninar, lenta e quase sem nada em volta. */
  memory: {
    bpm: 66,
    bar: 6,
    chords: [
      'D3 A3 F#4',
      'D3 A3 E4',
      'G2 D3 B3',
      'D3 A3 F#4',
      'E3 B3 G4',
      'B2 F#3 D4',
      'A2 E3 C#4',
      'B2 F#3 D4',
    ],
    pad: 0.15,
    arp: { pattern: '0..2..', voice: 'bell', octave: 1, gain: 0.05 },
    melody: { notes: LULLABY, voice: 'bell', gain: 0.12 },
  },
  sanctuary: {
    bpm: 58,
    bar: 8,
    chords: ['D3 A3 E4 F#4', 'G2 D3 B3 F#4', 'E3 B3 F#4 G4', 'A2 E3 B3 C#4'],
    pad: 0.15,
    arp: { pattern: '3...1.2.', voice: 'bell', octave: 1, gain: 0.08 },
  },
  aurora: {
    bpm: 92,
    bar: 8,
    chords: ['G3 B3 D4', 'E3 G3 B3', 'C3 E3 G3', 'D3 F#3 A3'],
    pad: 0.05,
    bass: { pattern: 'r...f...', gain: 0.2 },
    arp: { pattern: '0.1.2.1.', voice: 'pluck', octave: 1, gain: 0.09 },
    melody: {
      notes:
        'D5 - B4 D5 G5 - - - E5 - D5 B4 A4 - - - C5 - E5 G5 E5 - D5 - A4 - B4 - D5 - - - ' +
        'G5 - F#5 E5 D5 - B4 - G4 - A4 B4 E5 - - - C5 - B4 C5 E5 - G5 - F#5 - E5 - D5 - . .',
      voice: 'flute',
      gain: 0.11,
    },
  },
  forest: {
    bpm: 80,
    bar: 8,
    chords: ['E3 G3 B3', 'C3 E3 G3', 'A2 C3 E3', 'B2 D3 F#3'],
    pad: 0.09,
    bass: { pattern: 'r.....f.', gain: 0.2 },
    arp: { pattern: '0..2.1..', voice: 'wood', octave: 1, gain: 0.12 },
    melody: {
      notes:
        'B4 - - - G4 - - - E4 - - - . . . . A4 - - B4 C5 - - - B4 - - - . . . . ' +
        'E5 - - - D5 - B4 - G4 - - - . . . . F#4 - - G4 A4 - - - B4 - - - . . . .',
      voice: 'flute',
      gain: 0.09,
    },
  },
  king: {
    bpm: 138,
    bar: 8,
    chords: [
      'E3 G3 B3',
      'E3 G3 B3',
      'F3 A3 C4',
      'E3 G3 B3',
      'A3 C4 E4',
      'E3 G3 B3',
      'B2 D#3 F#3',
      'E3 G3 B3',
    ],
    bass: { pattern: 'rr.rf.rf', gain: 0.32 },
    arp: { pattern: '0.12.210', voice: 'pluck', octave: 1, gain: 0.08 },
    melody: {
      notes:
        'E5 - . E5 G5 - E5 - B4 - - - . . . . F5 - . F5 A5 - F5 - E5 - - - . . . . ' +
        'C5 - . C5 E5 - A5 - G5 - E5 - B4 - . . D#5 - . F#5 B5 - A5 - G5 - E5 - . . . .',
      voice: 'flute',
      gain: 0.12,
    },
    drums: { kick: 'x...x.x.', snare: '..x...x.', hat: 'x.x.x.xx' },
  },
  raizalta: {
    bpm: 100,
    bar: 8,
    chords: ['A3 C#4 E4', 'F#3 A3 C#4', 'D3 F#3 A3', 'E3 G#3 B3'],
    pad: 0.06,
    bass: { pattern: 'r..r..f.', gain: 0.2 },
    arp: { pattern: '02102120', voice: 'wood', octave: 1, gain: 0.13 },
    melody: {
      notes:
        'E5 - - C#5 - - B4 - A4 - - - . . . . F#5 - - E5 - - C#5 - B4 - - - . . . . ' +
        'A5 - - F#5 - - E5 - C#5 - - E5 - - . . D5 - C#5 - B4 - G#4 - A4 - - - . . . .',
      voice: 'flute',
      gain: 0.1,
    },
  },
  roots: {
    bpm: 62,
    bar: 8,
    chords: ['C#3 E3 G#3', 'A2 C#3 E3', 'C#3 E3 G#3', 'D3 F3 A3'],
    pad: 0.13,
    bass: { pattern: 'r.......', gain: 0.26 },
    arp: { pattern: '2.....0.', voice: 'bell', octave: 2, gain: 0.05 },
  },
  theater: {
    bpm: 150,
    bar: 6,
    chords: [
      'D3 F3 A3',
      'D3 F3 A3',
      'G3 A#3 D4',
      'D3 F3 A3',
      'A#2 D3 F3',
      'G2 A#2 D3',
      'A2 C#3 E3',
      'D3 F3 A3',
    ],
    bass: { pattern: 'r.....', gain: 0.3 },
    arp: { pattern: '..1.2.', voice: 'pluck', octave: 0, gain: 0.13 },
    melody: {
      notes:
        'A5 - F5 - A5 - D6 - - - A5 - A#5 - G5 - A#5 - A5 - - - F5 - ' +
        'D5 - F5 - A#5 - G5 - - - D5 - C#5 - E5 - G5 - F5 - - - . .',
      voice: 'bell',
      gain: 0.12,
    },
    drums: { kick: 'x.....', hat: '..x.x.' },
  },
  cantiga: {
    bpm: 104,
    bar: 6,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'G3 B3 D4',
      'D3 F#3 A3',
      'E3 G3 B3',
      'B2 D3 F#3',
      'A2 C#3 E3',
      'B2 D3 F#3',
      'G3 B3 D4',
      'E3 G3 B3',
      'D3 F#3 A3',
      'B2 D3 F#3',
      'G2 B2 D3',
      'A2 C#3 E3',
      'D3 F#3 A3',
      'D3 F#3 A3',
    ],
    pad: 0.07,
    bass: { pattern: 'r.....', gain: 0.18 },
    arp: { pattern: '0.1.2.', voice: 'pluck', octave: 1, gain: 0.08 },
    melody: { notes: LULLABY, voice: 'bell', gain: 0.1 },
  },
  mother: {
    bpm: 128,
    bar: 8,
    chords: ['D3 F3 A3', 'A#2 D3 F3', 'G2 A#2 D3', 'A2 C#3 E3'],
    pad: 0.06,
    bass: { pattern: 'r.rrf.r.', gain: 0.34 },
    arp: { pattern: '0.2.1.2.', voice: 'wood', octave: 1, gain: 0.12 },
    melody: {
      notes:
        'D5 - - - F5 - - - A5 - - - - - . . A#5 - - - A5 - F5 - - - - - . . . . ' +
        'E5 - - - F5 - - - D5 - - - A#4 - . . C#5 - - - E5 - - - A4 - - - . . . .',
      voice: 'flute',
      gain: 0.13,
    },
    drums: { kick: 'x..x..x.', snare: '....x...', hat: '..x...x.' },
  },
  dunes: {
    bpm: 74,
    bar: 8,
    chords: ['D3 F#3 A3', 'D#3 G3 A#3', 'D3 F#3 A3', 'C3 D#3 G3'],
    pad: 0.1,
    bass: { pattern: 'r..r..f.', gain: 0.24 },
    melody: {
      notes:
        'A4 - A#4 A4 F#4 - D4 - - - - - . . . . A#4 - C5 D5 - - C5 - A#4 - - - . . . . ' +
        'D5 - D#5 D5 C5 - A#4 - A4 - - - . . . . G4 - A4 A#4 A4 - G4 - F#4 - - - . . . .',
      voice: 'flute',
      gain: 0.12,
    },
    drums: { kick: 'x.....x.', hat: '..x...x.' },
  },
  ambarra: {
    bpm: 112,
    bar: 8,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'D#3 G3 A#3',
      'D3 F#3 A3',
      'G3 A#3 D4',
      'D3 F#3 A3',
      'C3 D#3 G3',
      'D3 F#3 A3',
    ],
    bass: { pattern: 'r.rf..r.', gain: 0.26 },
    arp: { pattern: '.1.2.1.0', voice: 'pluck', octave: 1, gain: 0.09 },
    melody: {
      notes:
        'D5 - D#5 D5 C5 D5 A#4 C5 A4 - - - . . . . A#4 - C5 D5 D#5 D5 C5 A#4 A4 - - - . . . . ' +
        'G4 A4 A#4 C5 D5 - G5 - F#5 - D5 - . . . . D#5 - D5 C5 A#4 - G4 - A4 - F#4 - D4 - . .',
      voice: 'pluck',
      gain: 0.17,
    },
    drums: { kick: 'x..x..x.', snare: '...x...x', hat: 'x.x.x.x.' },
  },
  /** Música de salão, bonita demais para ser sincera. */
  dinner: {
    bpm: 96,
    bar: 6,
    chords: ['D3 F#3 A3', 'A2 C#3 E3', 'B2 D3 F#3', 'G2 B2 D3'],
    pad: 0.09,
    bass: { pattern: 'r.....', gain: 0.2 },
    arp: { pattern: '..1.2.', voice: 'pluck', octave: 1, gain: 0.1 },
    melody: {
      notes: 'A5 - F#5 - D5 - C#5 - E5 - A4 - D5 - F#5 - B4 - G4 - B4 - D5 -',
      voice: 'bell',
      gain: 0.09,
    },
  },
  /** A mesma valsa, com fome. */
  banquet: {
    bpm: 176,
    bar: 6,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'D#3 G3 A#3',
      'D3 F#3 A3',
      'G3 A#3 D4',
      'D#3 G3 A#3',
      'A2 C#3 E3',
      'D3 F#3 A3',
    ],
    bass: { pattern: 'r.f.f.', gain: 0.28 },
    arp: { pattern: '0.1.2.', voice: 'pluck', octave: 1, gain: 0.1 },
    melody: {
      notes:
        'A5 - F#5 - D5 - A4 - D5 - F#5 - A#5 - G5 - D#5 - D5 - - - - - ' +
        'D5 - G5 - A#5 - A5 - G5 - D#5 - E5 - C#5 - A4 - D5 - - - . .',
      voice: 'pluck',
      gain: 0.17,
    },
    drums: { kick: 'x.....', snare: '..x.x.', hat: 'x.x.x.' },
  },
  /** Vai e volta, como a água. */
  reef: {
    bpm: 100,
    bar: 6,
    chords: [
      'A2 E3 C4',
      'F2 C3 A3',
      'G2 D3 B3',
      'E3 G3 B3',
      'A2 E3 C4',
      'F2 C3 A3',
      'D3 F3 A3',
      'E3 G#3 B3',
    ],
    pad: 0.11,
    bass: { pattern: 'r..f..', gain: 0.22 },
    arp: { pattern: '012212', voice: 'pluck', octave: 1, gain: 0.08 },
    melody: {
      notes:
        'E5 - - C5 - - A4 - - C5 - - D5 - - B4 - - B4 - - - . . ' +
        'E5 - - G5 - - A5 - - F5 - - D5 - - F5 - - E5 - - - . .',
      voice: 'flute',
      gain: 0.12,
    },
    drums: { kick: 'x.....', hat: '..x..x' },
  },
  /** Caixinha de música debaixo d'água. */
  coral: {
    bpm: 92,
    bar: 6,
    chords: [
      'F2 C3 A3',
      'C3 G3 E4',
      'D3 A3 F4',
      'A2 E3 C4',
      'A#2 F3 D4',
      'F2 C3 A3',
      'G2 D3 A#3',
      'C3 G3 E4',
    ],
    pad: 0.1,
    bass: { pattern: 'r.....', gain: 0.2 },
    arp: { pattern: '012.21', voice: 'wood', octave: 1, gain: 0.1 },
    melody: {
      notes:
        'A5 - - C6 - - G5 - - E5 - - F5 - G5 A5 - - E5 - - - . . ' +
        'D5 - F5 A#5 - - A5 - G5 F5 - - G5 - - A#5 - A5 G5 - - - . .',
      voice: 'bell',
      gain: 0.1,
    },
    drums: { hat: '...x..' },
  },
  /** Marujada: todo mundo bate o pé no convés. */
  maraveu: {
    bpm: 126,
    bar: 8,
    chords: [
      'C3 E3 G3',
      'G2 B2 D3',
      'A2 C3 E3',
      'F2 A2 C3',
      'C3 E3 G3',
      'G2 B2 D3',
      'F2 A2 C3',
      'C3 E3 G3',
    ],
    bass: { pattern: 'r.f.r.f.', gain: 0.24 },
    arp: { pattern: '.1.2.1.2', voice: 'pluck', octave: 1, gain: 0.09 },
    melody: {
      notes:
        'G5 - E5 G5 C6 - G5 - D5 - B4 D5 G5 - - - E5 - C5 E5 A5 - E5 - F5 - A5 G5 F5 - - - ' +
        'G5 - E5 G5 C6 - G5 - D5 E5 D5 B4 G4 - - - A4 - C5 F5 E5 - D5 - C5 - - - - - . .',
      voice: 'flute',
      gain: 0.12,
    },
    drums: { kick: 'x...x...', snare: '..x...x.', hat: 'x.x.x.x.' },
  },
  /** Largo e enorme, sem raiva. O tema de Âmbarra, visto de cima. */
  giant: {
    bpm: 108,
    bar: 8,
    chords: [
      'D2 A2 D3 F#3',
      'D#2 A#2 D#3 G3',
      'D2 A2 D3 F#3',
      'C2 G2 D#3 G3',
      'G2 D3 A#3 D4',
      'D#2 A#2 D#3 G3',
      'A2 E3 A3 C#4',
      'D2 A2 D3 F#3',
    ],
    pad: 0.13,
    bass: { pattern: 'r..r..r.', gain: 0.3 },
    arp: { pattern: '0.1.2.3.', voice: 'wood', octave: 1, gain: 0.09 },
    melody: {
      notes:
        'D5 - - - A4 - D5 - D#5 - - - G5 - - - F#5 - - - D5 - A4 - G4 - - - C5 - D5 - ' +
        'A#4 - - - D5 - G5 - G5 - - - A#5 - - - A5 - - - E5 - C#5 - D5 - - - - - . .',
      voice: 'flute',
      gain: 0.15,
    },
    drums: { kick: 'x..x..x.', snare: '....x...', hat: 'x.x.x.x.' },
  },
  /** No passo de quem não tem pressa nenhuma. */
  caravan: {
    bpm: 88,
    bar: 8,
    chords: [
      'D3 F#3 A3',
      'G2 B2 D3',
      'A2 C#3 E3',
      'D3 F#3 A3',
      'B2 D3 F#3',
      'G2 B2 D3',
      'E3 G3 B3',
      'A2 C#3 E3',
    ],
    pad: 0.07,
    bass: { pattern: 'r...f...', gain: 0.26 },
    arp: { pattern: '..1...2.', voice: 'wood', octave: 1, gain: 0.12 },
    melody: {
      notes:
        'D5 - F#5 - A5 - F#5 - G5 - - F#5 E5 - D5 - E5 - C#5 - E5 - A4 - D5 - - - . . . . ' +
        'F#5 - D5 - F#5 - A5 - B5 - - A5 G5 - F#5 - G5 - E5 - G5 - F#5 - E5 - - - . . . .',
      voice: 'flute',
      gain: 0.12,
    },
    drums: { kick: 'x...x...', hat: '..x...x.' },
  },
  /** Cantiga de barco, em valsa, com saudade de água. */
  oasis: {
    bpm: 84,
    bar: 6,
    chords: [
      'D3 A3 F#4',
      'B2 F#3 D4',
      'G2 D3 B3',
      'A2 E3 C#4',
      'D3 A3 F#4',
      'G2 D3 B3',
      'E3 B3 G4',
      'A2 E3 C#4',
    ],
    pad: 0.12,
    bass: { pattern: 'r.....', gain: 0.2 },
    arp: { pattern: '0.1.2.', voice: 'pluck', octave: 1, gain: 0.08 },
    melody: {
      notes:
        'F#5 - E5 D5 - - B4 - D5 F#5 - - G5 - F#5 D5 - - E5 - - - - - ' +
        'A5 - F#5 D5 - - B5 - A5 G5 - - F#5 - E5 G5 - F#5 E5 - - - - -',
      voice: 'flute',
      gain: 0.12,
    },
  },
  /** Grave e em compasso de martelo, com os mesmos acordes da cidade lá em cima. */
  mine: {
    bpm: 70,
    bar: 8,
    chords: ['D2 A2 D3', 'D2 A2 D#3', 'C2 G2 D#3', 'D2 A2 F#3'],
    pad: 0.12,
    bass: { pattern: 'r.r.....', gain: 0.3 },
    arp: { pattern: '....2..1', voice: 'wood', octave: 1, gain: 0.08 },
    melody: {
      notes:
        'D4 - - - - - F#4 - G4 - - - F#4 - - - D#4 - - - - - D4 - - - - - . . . . ' +
        'A4 - - - - - G4 - F#4 - - - D#4 - - - D4 - - - - - - - . . . . . . . .',
      voice: 'flute',
      gain: 0.08,
    },
    drums: { kick: 'x.x.....', hat: '......x.' },
  },
  forge: {
    bpm: 138,
    bar: 8,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'D#3 G3 A#3',
      'D3 F#3 A3',
      'G2 A#2 D3',
      'D#3 G3 A#3',
      'C3 D#3 G3',
      'D3 F#3 A3',
    ],
    bass: { pattern: 'rrfrrrfr', gain: 0.26 },
    arp: { pattern: '0.1.2.1.', voice: 'wood', octave: 1, gain: 0.1 },
    melody: {
      notes:
        'D5 - D5 D#5 - D5 A4 - F#4 - A4 - D5 - - - D#5 - D#5 G5 - D#5 D5 - A4 - A#4 - A4 - - - ' +
        'G4 - A#4 - D5 - G5 - F#5 - D#5 - A#4 - - - C5 - D#5 - D5 - C5 - A4 - F#4 - D4 - - -',
      voice: 'pluck',
      gain: 0.16,
    },
    drums: { kick: 'x..xx..x', snare: '..x...x.', hat: 'xxxxxxxx' },
  },
  lullaby: {
    bpm: 88,
    bar: 6,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'G3 B3 D4',
      'D3 F#3 A3',
      'E3 G3 B3',
      'B2 D3 F#3',
      'A2 C#3 E3',
      'B2 D3 F#3',
      'G3 B3 D4',
      'E3 G3 B3',
      'D3 F#3 A3',
      'B2 D3 F#3',
      'G2 B2 D3',
      'A2 C#3 E3',
      'D3 F#3 A3',
      'D3 F#3 A3',
    ],
    pad: 0.14,
    bass: { pattern: 'r.....', gain: 0.22 },
    melody: { notes: LULLABY, voice: 'flute', gain: 0.17 },
  },
} satisfies Record<string, Song>;

export type SongId = keyof typeof songs;

/** Música de cada cena do jogo. */
export const sceneSongs: Record<string, SongId> = {
  Title: 'title',
  Memory: 'memory',
  Sanctuary: 'sanctuary',
  Village: 'aurora',
  Forest: 'forest',
  King: 'forest',
  Raizalta: 'raizalta',
  Roots: 'roots',
  Theater: 'roots',
  Cantiga: 'cantiga',
  Heartwood: 'sanctuary',
  Dunes: 'dunes',
  Ambarra: 'ambarra',
  Mine: 'mine',
  Forge: 'mine',
  Oasis: 'oasis',
  Banquet: 'dinner',
  Caravan: 'caravan',
  Azhar: 'giant',
  Reef: 'reef',
  Maraveu: 'maraveu',
  Coral: 'coral',
};

/** Música de cada luta, pelo nome na barra de vida. */
export const bossSongs: Record<string, SongId> = {
  'Rei Gosma': 'king',
  'A Estrela do Espetáculo': 'theater',
  Titereiro: 'theater',
  'Forja Viva': 'forge',
  'Dor de Azhar': 'giant',
  Gula: 'banquet',
  'Árvore-mãe': 'mother',
  'Sono da árvore-mãe': 'lullaby',
};
