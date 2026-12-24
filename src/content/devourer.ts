/** Ajustes do capítulo 18, a noite sem Estrela. */
export const DEVOURER = {
  name: 'O Devorador',
  title: 'A última porta',
  health: 22_000,
  xp: 4000,
  guarded: 0.45,
  openMs: 2400,
  /** A vida em que ele engole o herói. */
  swallowAt: 0.4,
  walk: 44,
  damage: { heavy: 0.27, light: 0.2, belly: 0.16 },
  belly: { ms: 80_000, hits: 7, everyMs: 1700 },
};

export const TRAVELER_FIGHT = {
  name: 'Viajante',
  /** Quanto o herói precisa bater: a barra dele tem o mesmo tamanho da do herói. */
  weight: 17_000,
  xp: 2000,
};

/** Quanto tempo cada um dos créditos leva para subir inteiro. */
export const CREDITS_MS = 46_000;
