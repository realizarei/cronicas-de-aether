/** Gula, o cozinheiro. O primeiro dos Famintos. */
export const GULA = {
  name: 'Gula',
  title: 'O cozinheiro que nunca provou o bastante',
  health: 4600,
  xp: 320,
  /** Parte da vida em que ele serve tudo ao mesmo tempo. */
  furyAt: 0.45,
  furySpeed: 1.2,
  /** Dano a mais enquanto ele está engasgado. */
  weakness: 1.7,
  /** Quanto cada prato rebatido tira dele. */
  returned: 150,
  /** O doce dourado: parte da vida que volta ao jogador e vida que volta a Gula. */
  treat: { share: 0.35, host: 260, everyMs: 15000 },
  damage: { plate: 22, fork: 32, donut: 26, bite: 44 },
};
