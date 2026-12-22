import type { Point } from './ellipse';
import type { Rect } from './rect';

/** Reflete a direção ao encostar na borda do retângulo. Devolve também se bateu. */
export function bounceInside(at: Point, heading: Point, area: Rect) {
  const next = { ...heading };
  if ((at.x <= area.left && next.x < 0) || (at.x >= area.right && next.x > 0)) next.x = -next.x;
  if ((at.y <= area.top && next.y < 0) || (at.y >= area.bottom && next.y > 0)) next.y = -next.y;
  return { heading: next, hit: next.x !== heading.x || next.y !== heading.y };
}
