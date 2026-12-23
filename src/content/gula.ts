/** Gula, o cozinheiro. O primeiro dos Famintos. */
export const GULA = {
  name: 'Gula',
  title: 'O cozinheiro que nunca provou o bastante',
  health: 8400,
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
  returned: 200,
  /** Engolir alguém cura. Este dano, antes, faz ele cuspir. */
  swallow: { ms: 4200, heals: 600, rescue: 360 },
  /** O doce de luz: parte da vida que volta na hora. O preço é um nome. */
  treat: { share: 0.85, everyMs: 15000 },
  /** A mesa inclinada: a queda, em pixels por segundo, e as pimentas que acabam com ela. */
  tilt: { pull: [30, 56], peppers: 4, burn: 400 },
  /** Vida que sobra para o herói quando ele começa a oferecer. */
  hunger: 0.12,
  refusals: 3,
  damage: { plate: 30, sweep: 42, donut: 36, bite: 60, slide: 25, fall: 48 },
} as const;
