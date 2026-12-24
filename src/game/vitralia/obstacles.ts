import type { Point } from '@/core/movement/ellipse';
import type { Rect } from '@/core/movement/rect';

/** Quem entrou num obstáculo sai pelo lado mais perto. */
export function keepOutOfRect(point: Point, { left, right, top, bottom }: Rect): Point {
  const { x, y } = point;
  if (x <= left || x >= right || y <= top || y >= bottom) return { x, y };
  const ways = [
    { far: x - left, to: { x: left, y } },
    { far: right - x, to: { x: right, y } },
    { far: y - top, to: { x, y: top } },
    { far: bottom - y, to: { x, y: bottom } },
  ];
  return ways.reduce((best, way) => (way.far < best.far ? way : best)).to;
}
