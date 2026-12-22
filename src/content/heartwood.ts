/** A árvore-mãe, chefão de Raizalta. */
export const MOTHER = {
  name: 'Árvore-mãe',
  title: 'A que sonha com todos nós',
  health: 3200,
  /** Parte da vida em que brotam as flores da sede. */
  thirstAt: 0.62,
  /** Parte da vida em que bater deixa de adiantar. */
  songAt: 0.25,
  /** Parte da vida do jogador que volta quando o povo chega. */
  respite: 0.6,
  xp: 340,
  damage: { hand: 28, leaf: 13, quake: 36, seed: 12 },
  thirst: {
    health: 170,
    /** Vida que cada flor devolve à árvore, por segundo. */
    heal: 7,
  },
  /** Tempo dentro da luz para completar cada verso. */
  verseMs: 6200,
};

/** O que o segundo pedaço da Estrela dá. */
export const STAR_GIFT = {
  name: 'Luz da Estrela',
  description: 'Suas habilidades recarregam mais rápido.',
};
