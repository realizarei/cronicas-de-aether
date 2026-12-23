/** Tempestade, o dragão sem asas. A luta inteira é uma queda. */
export const TEMPEST = {
  name: 'Tempestade',
  title: 'O que nunca parou de cair',
  health: 11500,
  xp: 700,
  /** Parte da vida em que os raios ligam as ilhas, e em que Beira cai. */
  boltAt: 0.6,
  fallAt: 0.2,
  /** Escamas fechadas, e depois de atordoado. */
  guard: 0.5,
  exposed: 1.25,
  /** Saltar nele do alto de um destroço, e guiar um raio até ele. */
  leap: 640,
  conduct: 760,
  openMs: 3200,
  damage: { bite: 60, body: 30, rock: 28, strike: 46, link: 42 },
  link: { everyMs: 5200, warnMs: 1500, aim: 0.6 },
  /** Segundos segurando a vila, e na garganta dele até soltar o pedaço. */
  holdMs: 5600,
  throatMs: 1500,
} as const;
