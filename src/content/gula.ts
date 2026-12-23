/** Gula, o cozinheiro. O primeiro dos Famintos. */
export const GULA = {
  name: 'Gula',
  title: 'O cozinheiro que nunca provou o bastante',
  health: 5200,
  xp: 320,
  /** Parte da vida em que ele serve mais depressa. */
  furyAt: 0.76,
  furySpeed: 1.2,
  /** Parte da vida em que a mesa inclina, e em que ele para de lutar. */
  tiltAt: 0.55,
  offerAt: 0.2,
  /** Dano a mais enquanto ele está engasgado. */
  weakness: 1.7,
  /** Quanto cada prato rebatido tira dele. */
  returned: 150,
  /** Engolir alguém cura. Este dano, antes, faz ele cuspir. */
  swallow: { ms: 4200, heals: 380, rescue: 230 },
  /** O doce de luz: parte da vida que volta na hora. O preço é um nome. */
  treat: { share: 0.85, everyMs: 15000 },
  /** A mesa inclinada: a queda, em pixels por segundo, e as pimentas que acabam com ela. */
  tilt: { pull: [30, 56], peppers: 4, burn: 260 },
  /** Vida que sobra para o herói quando ele começa a oferecer. */
  hunger: 0.12,
  refusals: 3,
  damage: { plate: 22, sweep: 30, donut: 26, bite: 44, slide: 18, fall: 36 },
} as const;
