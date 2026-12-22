import type { Point } from './ellipse';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const keepInsideRect = ({ x, y }: Point, area: Rect): Point => ({
  x: Math.min(area.right, Math.max(area.left, x)),
  y: Math.min(area.bottom, Math.max(area.top, y)),
});

/** Empurra para o lado mais próximo quem entrou no retângulo. */
export function keepOutsideRect(point: Point, rect: Rect): Point {
  const { x, y } = point;
  if (x <= rect.left || x >= rect.right || y <= rect.top || y >= rect.bottom) return point;
  const exits = [
    { distance: x - rect.left, to: { x: rect.left, y } },
    { distance: rect.right - x, to: { x: rect.right, y } },
    { distance: y - rect.top, to: { x, y: rect.top } },
    { distance: rect.bottom - y, to: { x, y: rect.bottom } },
  ];
  return exits.reduce((best, exit) => (exit.distance < best.distance ? exit : best)).to;
}
