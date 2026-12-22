import type { Point } from './ellipse';

/** Ponta de um pescoço preso em `base`, que aponta para baixo quando `angle` é zero. */
export const swingTip = (base: Point, length: number, angle: number): Point => ({
  x: base.x - Math.sin(angle) * length,
  y: base.y + Math.cos(angle) * length,
});

/** Gira aos poucos na direção pedida, sem passar do limite. */
export function turnToward(angle: number, wanted: number, step: number, limit: number): number {
  const goal = Math.max(-limit, Math.min(limit, wanted));
  const gap = goal - angle;
  return Math.abs(gap) <= step ? goal : angle + Math.sign(gap) * step;
}
