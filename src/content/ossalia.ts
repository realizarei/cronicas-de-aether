/** Ajustes do capítulo 13, Ossália. */
export const REAPER = {
  name: 'A Morte Atrasada',
  title: 'Ela só está cansada',
  /** A barra não é vida: é quanto falta para o sino, em milissegundos. */
  bellMs: 150_000,
  xp: 1500,
  /** Parte do tempo em que ela derruba o herói, e em que para e abre a lista. */
  dropAt: 0.58,
  talkAt: 0.2,
  /** Quanto cada ponto de dano adianta o relógio. Ofegante, vale tudo. */
  pushMs: 5,
  guarded: 0.25,
  walk: 46,
  pantMs: 2600,
  heldMs: 3400,
  /** De quanto em quanto tempo os mortos da festa ajudam. */
  helpMs: 21_000,
  damage: { slice: 0.3, sweep: 0.3, hurl: 0.26, names: 0.12, void: 0.14 },
  /** Fatias que somem: o aviso, quanto tempo ficam fora e quantas ao mesmo tempo. */
  slices: { warnMs: 1150, goneMs: 9500, most: 3 },
  under: { ms: 17_000, hits: 3, back: 0.5 },
};
