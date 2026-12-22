export interface Progress {
  level: number;
  /** Experiência acumulada no nível atual. */
  xp: number;
}

export const xpToNext = (level: number) => 20 + (level - 1) * 18;

/** Soma experiência, subindo quantos níveis couberem. */
export function gainXp({ level, xp }: Progress, amount: number): Progress {
  let current = level;
  let left = xp + amount;
  while (left >= xpToNext(current)) {
    left -= xpToNext(current);
    current += 1;
  }
  return { level: current, xp: left };
}
