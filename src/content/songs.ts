import type { chapterEight } from './scores/chapterEight';
import type { chapterEighteen } from './scores/chapterEighteen';
import type { chapterEleven } from './scores/chapterEleven';
import type { chapterFifteen } from './scores/chapterFifteen';
import type { chapterFive } from './scores/chapterFive';
import type { chapterFour } from './scores/chapterFour';
import type { chapterFourteen } from './scores/chapterFourteen';
import type { chapterNine } from './scores/chapterNine';
import type { chapterOne } from './scores/chapterOne';
import type { chapterSeven } from './scores/chapterSeven';
import type { chapterSeventeen } from './scores/chapterSeventeen';
import type { chapterSix } from './scores/chapterSix';
import type { chapterTen } from './scores/chapterTen';
import type { chapterThirteen } from './scores/chapterThirteen';
import type { chapterThree } from './scores/chapterThree';
import type { chapterTwelve } from './scores/chapterTwelve';
import type { chapterTwo } from './scores/chapterTwo';

/**
 * Músicas simples dos reinos depois de Âmbarra. Os primeiros têm partituras inteiras em `scores`. Cada passo é uma colcheia: uma nota ("D5"), `-` para segurar a anterior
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
  /** Marcha de coliseu, metida e alegre. */
  arena: {
    bpm: 132,
    bar: 8,
    chords: [
      'D3 F#3 A3',
      'D3 F#3 A3',
      'G2 B2 D3',
      'A2 C#3 E3',
      'B2 D3 F#3',
      'G2 B2 D3',
      'E3 G3 B3',
      'A2 C#3 E3',
    ],
    pad: 0.05,
    bass: { pattern: 'r.r.f.r.', gain: 0.27 },
    arp: { pattern: '0.2.1.2.', voice: 'wood', octave: 1, gain: 0.09 },
    melody: {
      notes:
        'D5 - D5 A4 D5 - F#5 - A5 - F#5 - D5 - - - B5 - A5 G5 F#5 - G5 - A5 - - - E5 - - - ' +
        'D5 - D5 F#5 B5 - A5 - G5 - F#5 - G5 - B5 - E5 - G5 - B5 - A5 G5 A5 - - - . . . .',
      voice: 'pluck',
      gain: 0.15,
    },
    drums: { kick: 'x..xx...', snare: '....x..x', hat: 'x.x.x.x.' },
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

export type SongId =
  | keyof typeof songs
  | keyof typeof chapterOne
  | keyof typeof chapterTwo
  | keyof typeof chapterThree
  | keyof typeof chapterFour
  | keyof typeof chapterFive
  | keyof typeof chapterSix
  | keyof typeof chapterSeven
  | keyof typeof chapterEight
  | keyof typeof chapterNine
  | keyof typeof chapterTen
  | keyof typeof chapterEleven
  | keyof typeof chapterTwelve
  | keyof typeof chapterThirteen
  | keyof typeof chapterFourteen
  | keyof typeof chapterFifteen
  | keyof typeof chapterSeventeen
  | keyof typeof chapterEighteen;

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
  Escape: 'chase',
  Oasis: 'oasis',
  Banquet: 'dinner',
  Caravan: 'caravan',
  Azhar: 'giant',
  Voyage: 'voyage',
  Shore: 'shore',
  Ashes: 'ashes',
  Brasaforte: 'brasaforte',
  Crater: 'brasaforte',
  Lodge: 'bells',
  Altoraio: 'altoraio',
  Skyfall: 'tempest',
  Beira: 'kites',
  Horava: 'horava',
  Mimic: 'mimic',
  Midnight: 'midnight',
  Attic: 'farewell',
  Cristalys: 'cristalys',
  Prison: 'cristalys',
  Mirror: 'reflex',
  Dream: 'dream',
  Nightmare: 'nightmare',
  Library: 'library',
  Rascunho: 'draft',
  Eraser: 'eraser',
  Vitralia: 'vitrine',
  Museum: 'vitrine',
  Reliquary: 'vitrine',
  Ossalia: 'carnival',
  Reaper: 'carnival',
  Trincalia: 'trench',
  Generals: 'trench',
  Umbravel: 'shadowRoad',
  Ballroom: 'ball',
  Collapse: 'ruin',
  // Oca não tem música nenhuma, nem o último duelo.
  Lumen: 'white',
  Beds: 'cradle',
  Seraph: 'white',
  Eve: 'eve',
  StarDoor: 'starDoor',
  Shadow: 'starDoor',
  HomeWalk: 'dawn',
  House: 'crust',
  Hydra: 'abyss',
  Reef: 'reef',
  Maraveu: 'maraveu',
  Coral: 'coral',
  Arena: 'arena',
  ArenaFinal: 'arena',
};

/** Música de cada luta, pelo nome na barra de vida. */
export const bossSongs: Record<string, SongId> = {
  'Rei Gosma': 'king',
  'A Estrela do Espetáculo': 'theater',
  Titereiro: 'theater',
  Dara: 'theater',
  Vésper: 'vesper',
  'Dor de Azhar': 'giant',
  'Hidra das Marés': 'hydra',
  'Rei Escória': 'slag',
  Carvão: 'slag',
  Tempestade: 'tempest',
  Mímica: 'mimic',
  'O Último Guardião': 'guardian',
  'O Reflexo': 'reflex',
  'O Pesadelo': 'nightmare',
  'A Borracha': 'eraser',
  Relicário: 'reliquary',
  'A Morte Atrasada': 'reaper',
  'Os Dois Generais': 'generals',
  Morvan: 'waltz',
  'Serafim Primeiro': 'seraph',
  'O Devorador': 'devourer',
  'A Meia-Noite': 'midnight',
  'Segure Beira': 'tempest',
  Gula: 'banquet',
  'Sono da árvore-mãe': 'mother',
};
