/** O Último Guardião: Téo não pode ser vencido, só dispensado. */
export const GUARDIAN = {
  name: 'O Último Guardião',
  title: 'Uma ordem que ninguém desfez',
  health: 12500,
  xp: 780,
  /** Em que parte da vida o elmo racha. */
  cracksAt: [0.75, 0.5, 0.25] as readonly number[],
  guard: 0.55,
  exposed: 1.3,
  /** Quem escapa da sequência inteira ganha a brecha comprida. */
  openMs: 2700,
  shortMs: 900,
  /** Quanto ele luta já sem vida, até alguém dar a ordem. */
  risesMs: 9000,
  damage: { slash: 40, last: 54, heavy: 74, thrust: 58, slam: 50 },
} as const;

/** O Reflexo: aprende para que lado o jogador rola, e bate ali antes. */
export const REFLEX = {
  name: 'O Reflexo',
  title: 'Você, do outro lado',
  health: 13000,
  xp: 900,
  flipAt: 0.6,
  ownAt: 0.24,
  guard: 0.6,
  exposed: 1.3,
  openMs: 2500,
  /** Roladas para o mesmo lado até ele ter certeza. */
  sure: 2,
  memory: 6,
  damage: { slash: 46, guess: 60, slam: 52, shot: 26, pillar: 50, ring: 44 },
} as const;
