/** Máquinas que a Forja Viva fez. O desenho é assets/mine/<id>.png. */
export const mineEnemies = {
  /** Salta e cai em cima de onde o jogador estava. */
  marreta: { name: 'Marreta', health: 175, damage: 28, xp: 34, speed: 0, sight: 145 },
  /** Fica longe e joga brasas que deixam o chão pegando fogo. */
  lampiao: { name: 'Lampião', health: 125, damage: 22, xp: 32, speed: 38, sight: 165 },
} as const;

export type MineEnemyId = keyof typeof mineEnemies;
