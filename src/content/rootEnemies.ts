/** Inimigo das raízes. O desenho é assets/roots/<id>.png. */
export interface RootEnemy {
  name: string;
  health: number;
  damage: number;
  xp: number;
  speed: number;
  sight: number;
}

export const rootEnemies = {
  /** Anda por baixo da terra e brota nos pés do jogador. */
  cravo: { name: 'Cravo', health: 92, damage: 22, xp: 18, speed: 84, sight: 170 },
  /** Fica no lugar e atira espinhos em leque. */
  espinheiro: { name: 'Espinheiro', health: 78, damage: 15, xp: 16, speed: 0, sight: 190 },
} as const satisfies Record<string, RootEnemy>;

export type RootEnemyId = keyof typeof rootEnemies;
