import type { Point } from '../movement/ellipse';

interface Aimable {
  readonly center: Point;
  readonly alive: boolean;
}

/** Centro do alvo vivo mais próximo dentro do alcance, para mirar sem mouse. */
export function nearestTarget(
  from: Point,
  targets: readonly Aimable[],
  range: number,
): Point | null {
  let best: Point | null = null;
  let bestDistance = range;
  for (const { alive, center } of targets) {
    if (!alive) continue;
    const distance = Math.hypot(center.x - from.x, center.y - from.y);
    if (distance > bestDistance) continue;
    best = center;
    bestDistance = distance;
  }
  return best;
}
