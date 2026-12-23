/** A árvore-mãe, chefão de Raizalta. Não tem vida: tem uma barra de sono, de 0 a 100. */
export const MOTHER = {
  name: 'Árvore-mãe',
  title: 'A que sonha com todos nós',
  sleep: 'Sono da árvore-mãe',
  /** Quanto cada coração dá de sono, e quanto tempo é preciso cantar parado ao lado dele. */
  heartSleep: 15,
  heartMs: 5000,
  /** Quanto ela desperta a cada golpe que leva. */
  hitWakes: 6,
  /** O sono no fim de cada parte. */
  steps: { hearts: 45, turn: 70, choir: 92 },
  /** Parte da vida do jogador que volta entre as partes. */
  respite: 0.4,
  xp: 340,
  damage: { hand: 36, leaf: 18, sweep: 30 },
  /** Tempo dentro da luz para completar cada verso. */
  verseMs: 7000,
};

/** O que o segundo pedaço da Estrela dá. */
export const STAR_GIFT = {
  name: 'Luz da Estrela',
  description: 'Suas habilidades recarregam mais rápido.',
};
