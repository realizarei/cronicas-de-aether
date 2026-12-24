/** Ajustes do capítulo 12, Vitrália. */

/** Barulho no museu, de 0 a 1. No 1, o Relicário escuta. */
export const NOISE = {
  swing: 0.34,
  roll: 0.3,
  skill: 0.6,
  loud: 1,
  chime: 0.35,
  latch: 0.26,
  /** Quanto some por segundo. */
  calm: 0.14,
};

/** O trinco só gira quando o anel está apertado. */
export const LATCH = {
  periodMs: 1500,
  /** Parte final do ciclo em que a volta conta. */
  window: 0.34,
  turns: 3,
  /** Mais longe que isto, a mão solta o trinco. */
  reach: 46,
};

/** Andando de meias sobre o vidro. */
export const SOCKS = { city: 0.85, museum: 0.62 };

export const RELICARIO = {
  name: 'Relicário',
  title: 'O terceiro Faminto',
  health: 7000,
  xp: 1300,
  /** A virada: as vitrines de areia. */
  sandAt: 0.55,
  /** Na corrida final, a vida que sobra quando ele foge de cada parada. */
  flights: [0.37, 0.18, 0],
  /** Quanto do golpe passa enquanto ele está inteiro. */
  guarded: 0.3,
  walk: 42,
  openMs: 2400,
  fallenMs: 2800,
  /** Parte da vida cheia do herói. */
  damage: {
    bell: 0.32,
    shard: 0.12,
    cane: 0.26,
    glide: 0.3,
    hole: 0.14,
    debris: 0.12,
    rubble: 0.08,
    sand: 0.33,
  },
  holes: { radius: 20, crackMs: 620, openMs: 8500, most: 6 },
};

export const SAND = {
  /** Tempo para a areia encher uma vitrine sozinha. */
  fillMs: 55000,
  /** Golpes no ponto certo para abrir cada uma. */
  hits: 3,
  /** Depois de um acerto, o ponto se apaga. Bater nessa hora racha a outra. */
  dimMs: 1500,
  graceMs: 450,
  wrong: 0.12,
  relief: 0.14,
  /** Depois de transbordar, a areia baixa até aqui. */
  drained: 0.4,
};
