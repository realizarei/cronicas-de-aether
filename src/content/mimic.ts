/** Mímica. Ela não tem redenção, e gosta do que faz. */
export const MIMIC = {
  name: 'Mímica',
  title: 'Quem você quiser que ela seja',
  health: 11000,
  xp: 760,
  /** Parte da vida em que a praça enche, e em que ela vira o guia. */
  crowdAt: 0.56,
  guideAt: 0.12,
  guard: 0.62,
  exposed: 1.3,
  openMs: 2300,
  faceMs: 8500,
  damage: { lunge: 52, lesson: 56, scroll: 26 },
  /** No meio da multidão: achar a certa, e o que custa errar. */
  crowd: { found: 900, openMs: 3400, heal: 380, healEveryMs: 1100, waitMs: 9000 },
} as const;

/** A Meia-Noite: cada parte da vida que perde, ela volta dez segundos. */
export const MIDNIGHT = {
  name: 'A Meia-Noite',
  title: 'O dia que não quer acabar',
  health: 13500,
  xp: 820,
  /** Em que parte da vida ela volta o tempo. Cada volta deixa um eco do jogador. */
  rewindAt: [0.84, 0.68, 0.52, 0.36, 0.2] as readonly number[],
  loopMs: 10000,
  guard: 0.72,
  exposed: 1.25,
  openMs: 2400,
  /** Quanto do golpe original um eco repete. */
  echo: 0.4,
  cog: { windMs: 550, everyMs: 2600, damage: 95 },
  damage: { hand: 52, chime: 40, hour: 48 },
} as const;
