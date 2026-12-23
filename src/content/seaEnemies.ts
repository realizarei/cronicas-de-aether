/** Bichos do recife. Cada um só acorda na maré dele. O desenho é assets/sea/<id>.png. */
export const seaEnemies = {
  /** Na seca, mira de lado e corre como só siri corre. Na cheia, se enterra. */
  siri: { name: 'Siri', health: 220, damage: 30, xp: 42, speed: 58, sight: 200 },
  /** Na cheia, vem flutuando e solta um choque em volta. Na seca, fica mole no chão. */
  medusa: { name: 'Medusa', health: 180, damage: 27, xp: 40, speed: 36, sight: 190 },
} as const;

export type SeaEnemyId = keyof typeof seaEnemies;
