/** A Borracha: ela apaga o jogo. */
export const ERASER = {
  name: 'A Borracha',
  title: 'Ela apaga o jogo',
  health: 8500,
  xp: 1100,
  /** Vida em que as letras somem, e em que Vésper chega. */
  outlineAt: 0.6,
  returnAt: 0.35,
  /** Parte do dano que passa enquanto ela não está gasta. */
  guarded: 0.45,
  openMs: 2500,
  walk: 40,
  /** Cada golpe tira uma parte da vida cheia do herói. O pesado chega a um terço. */
  damage: { rub: 0.26, crumb: 0.14, stamp: 0.32, blow: 0.18, fall: 0.12 },
  /** O chão apagado volta sozinho, e nunca passa desta parte da sala. */
  floor: { backMs: 20_000, most: 0.42, mendMs: 3500, mendReach: 56 },
  paper: { health: 260, damage: 30, xp: 45 },
} as const;
