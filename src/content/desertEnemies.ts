/** Inimigo do deserto. O desenho é assets/ambarra/<id>.png. */
export interface DesertEnemy {
  name: string;
  health: number;
  damage: number;
  xp: number;
  speed: number;
  sight: number;
}

export const desertEnemies = {
  /** Ergue o ferrão, trava a mira e corre em linha reta. */
  escorpiao: { name: 'Escorpião', health: 150, damage: 26, xp: 30, speed: 46, sight: 170 },
  /** Um gênio de areia que ronda o jogador e solta anéis de areia. */
  rodamoinho: { name: 'Rodamoinho', health: 120, damage: 20, xp: 28, speed: 40, sight: 180 },
} as const satisfies Record<string, DesertEnemy>;

export type DesertEnemyId = keyof typeof desertEnemies;
