/** Inimigo comum. O desenho é assets/combat/<id>.png. */
export interface Enemy {
  name: string;
  health: number;
  damage: number;
  xp: number;
  /** Pixels por segundo. */
  speed: number;
  /** Distância em que percebe o jogador. */
  sight: number;
  /** 'leap' pula em cima; 'spit' mantém distância e cospe. */
  behavior: 'leap' | 'spit';
}

export const enemies = {
  'gosma-verde': {
    name: 'Gosma verde',
    health: 44,
    damage: 14,
    xp: 8,
    speed: 30,
    sight: 120,
    behavior: 'leap',
  },
  'gosma-azul': {
    name: 'Gosma azul',
    health: 34,
    damage: 11,
    xp: 10,
    speed: 26,
    sight: 145,
    behavior: 'spit',
  },
} as const satisfies Record<string, Enemy>;

export type EnemyId = keyof typeof enemies;
