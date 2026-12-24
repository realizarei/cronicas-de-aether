import type { Point } from './ellipse';

/** De um ponto para o outro, com comprimento 1. */
export const headingTo = (from: Point, to: Point): Point => {
  const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / far, y: (to.y - from.y) / far };
};
