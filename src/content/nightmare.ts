/** O Pesadelo: feito das escolhas do jogador. */
export const NIGHTMARE = {
  name: 'O Pesadelo',
  title: 'Feito do que você escolheu',
  health: 11000,
  xp: 950,
  /** Quanto de vida sobra ao fim de cada sala. A virada é na última. */
  rooms: [0.83, 0.66, 0.5] as readonly number[],
  /** Vida mostrada diante da porta, onde bater não adianta. */
  doorShare: 0.15,
  exposed: 1.35,
  openMs: 2400,
  walk: 42,
  damage: { row: 50, hands: 52, ember: 46, charge: 58, scream: 42, knock: 34 },
  /** A lareira: o raio da luz vai do mínimo ao máximo conforme a lenha. */
  fire: { min: 46, max: 158, burnMs: 30_000, log: 0.55 },
  hands: { everyMs: 2900, speed: 26, heal: 420 },
  /** Até onde quem ficou para trás protege. */
  memory: 76,
  /** A criança: tempo sem olhar, com o aviso e olhando. */
  watch: { calmMs: 3200, warnMs: 900, lookMs: 1700 },
  knockMs: 2100,
} as const;
