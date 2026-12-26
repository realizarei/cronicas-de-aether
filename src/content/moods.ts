/** O clima de cada lugar: quão escuro é, de que cor é a sombra e quanta névoa passa. */
export interface PlaceMood {
  /** Cor que multiplica tudo o que está longe de uma luz. Quanto mais escura, mais noite. */
  dark: number;
  /** Névoa: cor e força, de 0 a 1. */
  mist?: { color: number; alpha: number };
  /** Clarão em volta do herói. */
  hero?: { radius: number; color: number };
}

const TORCH = { radius: 104, color: 0xb98a5c };
const MOON = { radius: 104, color: 0x7f92b8 };

/** Pelo nome da cena. Quem não está aqui fica com a própria luz. */
export const moods: Record<string, PlaceMood> = {
  Village: { dark: 0x4a5296, mist: { color: 0x8f9ee0, alpha: 0.1 }, hero: MOON },
  Forest: { dark: 0x4c6594, mist: { color: 0x86b8c8, alpha: 0.18 }, hero: MOON },
  King: { dark: 0x566a92, mist: { color: 0x8fbf8a, alpha: 0.16 }, hero: MOON },
  Raizalta: { dark: 0x55748c, mist: { color: 0x9fd0c0, alpha: 0.12 }, hero: MOON },
  Woodlot: { dark: 0x333c66, mist: { color: 0x7f8fc0, alpha: 0.18 }, hero: MOON },
  Roots: { dark: 0x4a4468, mist: { color: 0xa090c8, alpha: 0.14 }, hero: TORCH },
  Theater: { dark: 0x7a688e, hero: TORCH },
  Heartwood: { dark: 0x74709a, mist: { color: 0xc8b0a0, alpha: 0.12 }, hero: TORCH },
  Arena: { dark: 0xffeee2 },
  ArenaFinal: { dark: 0xffe8d8 },
  Camp: { dark: 0x666c96, mist: { color: 0x7f8fc0, alpha: 0.1 }, hero: MOON },
  Dunes: { dark: 0xa87a78, mist: { color: 0xe8b080, alpha: 0.12 }, hero: TORCH },
  Ambarra: { dark: 0x94707e, mist: { color: 0xe0a878, alpha: 0.08 }, hero: TORCH },
  Mine: { dark: 0x453a5c, mist: { color: 0x9a80b0, alpha: 0.14 }, hero: TORCH },
  Escape: { dark: 0x5c4468, mist: { color: 0xc08a78, alpha: 0.16 }, hero: TORCH },
  Forge: { dark: 0x5a4058, hero: TORCH },
  Oasis: { dark: 0x7c74a0, mist: { color: 0xc8a8e0, alpha: 0.12 }, hero: TORCH },
  Banquet: { dark: 0x6e5474, hero: TORCH },
  Caravan: { dark: 0x8c7890, mist: { color: 0xe8c090, alpha: 0.08 }, hero: TORCH },
  Azhar: { dark: 0x94788c, mist: { color: 0xe0b890, alpha: 0.16 }, hero: TORCH },
  Brasaforte: { dark: 0x9a7484, mist: { color: 0xe08a58, alpha: 0.08 }, hero: TORCH },
  Crater: { dark: 0xa87a78, hero: TORCH },
  Altoraio: { dark: 0x8c8cc0, mist: { color: 0xc8c0f0, alpha: 0.1 }, hero: MOON },
  Skyfall: { dark: 0xd0d0f0 },
  Horava: { dark: 0x9a90c0, mist: { color: 0xc8b8e8, alpha: 0.08 }, hero: TORCH },
  Mimic: { dark: 0x7c6c9c, hero: TORCH },
  Midnight: { dark: 0x8880b8, hero: MOON },
  Cristalys: { dark: 0x8494c8, mist: { color: 0xd8e8ff, alpha: 0.12 }, hero: TORCH },
  Prison: { dark: 0x5c74b0, mist: { color: 0x9fd0f0, alpha: 0.1 }, hero: MOON },
  Mirror: { dark: 0x98a4d8, hero: MOON },
  Attic: { dark: 0xd0c0c8 },
  Dream: { dark: 0xe8c8f0, mist: { color: 0xf7c8e0, alpha: 0.14 } },
  Nightmare: { dark: 0x9a88c8, mist: { color: 0xb57edc, alpha: 0.1 }, hero: MOON },
  Library: { dark: 0x8a7488, mist: { color: 0xe8d0a0, alpha: 0.06 }, hero: TORCH },
  Rascunho: { dark: 0xd8cce0 },
  Eraser: { dark: 0xe0d8d8 },
  Beira: { dark: 0xc0b4dc, hero: TORCH },
  Lodge: { dark: 0xc8b0b8 },
  Ashes: { dark: 0x7a4a5c, mist: { color: 0xc87858, alpha: 0.12 }, hero: TORCH },
  Hydra: { dark: 0x7088b8, mist: { color: 0x7fb8d8, alpha: 0.12 }, hero: MOON },
  Shore: { dark: 0xb0a8d8 },
  Voyage: { dark: 0xc4b4d8, hero: MOON },
  Reef: { dark: 0x567aa4, mist: { color: 0x9fd8e0, alpha: 0.12 }, hero: MOON },
  Maraveu: { dark: 0x506c9c, mist: { color: 0xa0c8e8, alpha: 0.14 }, hero: MOON },
  Vitralia: { dark: 0xc8d8e8, mist: { color: 0xbfe8e0, alpha: 0.06 } },
  Museum: { dark: 0x8098b0, mist: { color: 0xbfe8e0, alpha: 0.08 }, hero: MOON },
  Reliquary: { dark: 0x88a0b8, mist: { color: 0x9fd8d0, alpha: 0.1 }, hero: MOON },
  Ossalia: { dark: 0x7c64a8, mist: { color: 0xe0457b, alpha: 0.07 }, hero: TORCH },
  Reaper: { dark: 0x7a68a8, mist: { color: 0x3fb8af, alpha: 0.12 }, hero: MOON },
  Trincalia: { dark: 0x988878, mist: { color: 0xc8b090, alpha: 0.14 }, hero: TORCH },
  Generals: { dark: 0xa08878, mist: { color: 0xc89070, alpha: 0.16 }, hero: TORCH },
  Umbravel: { dark: 0x4c4070, mist: { color: 0x8a5a90, alpha: 0.18 }, hero: TORCH },
  Ballroom: { dark: 0x7c6088, hero: TORCH },
  Collapse: { dark: 0x7a5a80, mist: { color: 0x4b2e5a, alpha: 0.2 }, hero: TORCH },
  Oca: { dark: 0xe2e2e2 },
  Resto: { dark: 0xc8c8c8 },
  Lumen: { dark: 0xffffff },
  Beds: { dark: 0x5c6488, hero: MOON },
  Seraph: { dark: 0xffffff },
  Eve: { dark: 0x6a5a88, mist: { color: 0xc8a0c0, alpha: 0.08 }, hero: TORCH },
  StarDoor: { dark: 0x5a4a80, mist: { color: 0xb8a0e8, alpha: 0.12 }, hero: MOON },
  Shadow: { dark: 0x8478a8, mist: { color: 0x6b5f9a, alpha: 0.14 }, hero: MOON },
  Traveler: { dark: 0x8c88a4 },
  HomeWalk: { dark: 0xc8b0b8 },
  House: { dark: 0xb0909c, hero: TORCH },
  DarkWalk: { dark: 0x7c7498 },
  Coral: { dark: 0x4a64a0, mist: { color: 0xb0b8f0, alpha: 0.14 }, hero: MOON },
};
