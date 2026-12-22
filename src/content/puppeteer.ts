/** O Titereiro, chefe menor de Raizalta. */
export const PUPPETEER = {
  name: 'Titereiro',
  title: 'O dono do Grande Teatro das Raízes',
  giant: 'A Estrela do Espetáculo',
  /** Vida da marionete gigante e a dele, uma depois da outra. */
  giantHealth: 2100,
  health: 1350,
  /** Parte da vida em que a marionete perde o fio de uma das mãos. */
  snapAt: 0.5,
  /** Parte da vida em que ele acelera. */
  furyAt: 0.4,
  /** Parte da vida do jogador que volta entre os atos. */
  respite: 0.5,
  xp: 190,
  /** Rolamentos para arrebentar os fios. */
  rolls: 2,
  /** Quanto tempo ele controla o jogador antes de jogá-lo no chão. */
  holdMs: 6500,
  stunMs: 3600,
  damage: { fist: 28, spin: 20, needle: 13, rain: 18, throw: 22 },
};
