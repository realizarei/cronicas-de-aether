import type { Point } from '../movement/ellipse';

interface Aimable {
  readonly center: Point;
  readonly alive: boolean;
}

/** O que pode ser acertado sem o jogador escolher: quem é duvidoso fica de fora. */
export const sureTargets = <T extends { readonly isDoubtful?: boolean }>(targets: readonly T[]) =>
  targets.filter(({ isDoubtful }) => !isDoubtful);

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
