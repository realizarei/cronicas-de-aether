/** A árvore-mãe, chefão de Raizalta. Não tem vida: tem uma barra de sono, de 0 a 100. */
export const MOTHER = {
  name: 'Árvore-mãe',
  title: 'A que sonha com todos nós',
  sleep: 'Sono da árvore-mãe',
  /** Quanto cada coração dá de sono, e quanto tempo é preciso cantar parado ao lado dele. */
  heartSleep: 15,
  heartMs: 4200,
  /** Quanto ela desperta a cada golpe que leva. */
  hitWakes: 4,
  /** O sono no fim de cada parte. */
  steps: { hearts: 45, turn: 70, choir: 92 },
  /** Parte da vida do jogador que volta entre as partes. */
  respite: 0.6,
  xp: 340,
  damage: { hand: 26, leaf: 13, sweep: 22 },
  /** Tempo dentro da luz para completar cada verso. */
  verseMs: 7000,
};

/** O que o segundo pedaço da Estrela dá. */
export const STAR_GIFT = {
  name: 'Luz da Estrela',
  description: 'Suas habilidades recarregam mais rápido.',
};
