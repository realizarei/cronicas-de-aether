/** Ajustes do capítulo 14, Trincália. */
export const GENERALS = {
  name: 'Os Dois Generais',
  title: 'Cem anos de razão',
  xp: 1700,
  health: 8400,
  /** O golpe do herói mal arranha a armadura. O do outro general, não. */
  guarded: 0.4,
  /** Parte da vida cheia que um tira do outro por engano. */
  friendly: 0.11,
  stunMs: 2600,
  /** A virada: a vida de um deles, ou a diferença entre os dois. */
  turnAt: 0.62,
  /** Quando os dois chegam aqui, os exércitos entram. */
  armiesAt: 0.3,
  walk: { lira: 40, dorso: 54 },
  damage: { arrow: 0.16, snipe: 0.28, charge: 0.3, quake: 0.24, rock: 0.2, clash: 0.16 },
  execution: { everyMs: 8200, warnMs: 3000, hits: 4, share: 0.2 },
  block: { goal: 8, firstMs: 1500, leastMs: 900, radius: 26 },
};

/** Pedras perdidas que caem na trincheira. */
export const STRAY = { everyMs: 1500, warnMs: 1200, radius: 18, damage: 0.12 };
