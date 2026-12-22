import type { Point } from '../movement/ellipse';
import type { CombatStats } from './stats';

const CRITICAL_MULTIPLIER = 1.8;

/** Sorteia o dano de um golpe. A variação deixa os números vivos sem mudar a média. */
export function rollDamage(
  { power, criticalChance }: Pick<CombatStats, 'power' | 'criticalChance'>,
  multiplier: number,
  random: () => number = Math.random,
): { damage: number; critical: boolean } {
  const critical = random() < criticalChance;
  const variation = 0.9 + random() * 0.2;
  const damage = power * multiplier * variation * (critical ? CRITICAL_MULTIPLIER : 1);
  return { damage: Math.max(1, Math.round(damage)), critical };
}

/** Diferença entre dois ângulos em radianos, de -π a π. */
export function angleBetween(a: number, b: number): number {
  const turn = Math.PI * 2;
  return a - b - turn * Math.round((a - b) / turn);
}

export interface Arc {
  origin: Point;
  /** Direção em radianos: 0 é a direita e π/2 é embaixo. */
  angle: number;
  /** Abertura em graus. */
  arc: number;
  reach: number;
}

/** Confere se um alvo redondo encosta no arco do golpe. Muito perto, acerta de qualquer lado. */
export function isInArc(
  target: Point,
  radius: number,
  { origin, angle, arc, reach }: Arc,
): boolean {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (distance > reach + radius) return false;
  if (distance <= radius) return true;
  const slack = Math.asin(Math.min(1, radius / distance));
  return Math.abs(angleBetween(Math.atan2(dy, dx), angle)) <= (arc * Math.PI) / 360 + slack;
}
