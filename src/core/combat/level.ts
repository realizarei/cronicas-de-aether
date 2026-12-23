export interface Progress {
  level: number;
  /** Experiência acumulada no nível atual. */
  xp: number;
}

export const xpToNext = (level: number) => 20 + (level - 1) * 18;

/** Muito além do que a história alcança. Segura salvamentos mexidos à mão. */
export const MAX_LEVEL = 999;

/** Soma experiência, subindo quantos níveis couberem. */
export function gainXp({ level, xp }: Progress, amount: number): Progress {
  let current = level;
  let left = xp + amount;
  while (current < MAX_LEVEL && left >= xpToNext(current)) {
    left -= xpToNext(current);
    current += 1;
  }
  // No último nível a barra enche e para.
  if (current >= MAX_LEVEL) left = Math.min(left, xpToNext(current) - 1);
  return { level: current, xp: left };
}
