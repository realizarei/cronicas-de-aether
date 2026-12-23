/** O Titereiro, chefe menor de Raizalta. */
export const PUPPETEER = {
  name: 'Titereiro',
  title: 'O dono do Grande Teatro das Raízes',
  giant: 'A Estrela do Espetáculo',
  /** A marionete só abre o espetáculo. */
  giantHealth: 1500,
  /** Quanto a Dara aguenta. Bater nela é bater numa pessoa. */
  daraHealth: 1000,
  /** Abaixo desta parte ela sai ferida e não ajuda na luta seguinte. */
  daraBruised: 0.5,
  health: 3400,
  /** Parte da vida em que a marionete perde o fio de uma das mãos. */
  snapAt: 0.5,
  /** Parte da vida em que ele sobe e chama a plateia. */
  finaleAt: 0.5,
  /** Parte da vida do jogador que volta entre os atos. */
  respite: 0.35,
  xp: 190,
  stunMs: 3600,
  /** Quanto dura a poção do guia, e de quanto em quanto tempo ele joga outra. */
  potionMs: 10000,
  potionEvery: 13000,
  /** Parte da vida que uma fruta da plateia devolve. */
  fruit: 0.08,
  damage: { fist: 38, spin: 27, needle: 18, rain: 24, dash: 27, leap: 33, pinecone: 22 },
};

/** Guarda em `progress.roots` que a Dara apanhou demais para lutar de novo. */
export const DARA_BRUISED = 'dara-ferida';
