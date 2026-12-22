import { type Ellipse, keepInsideAny, type Point } from './ellipse';

/** Ponte reta entre dois pontos. */
export interface Bridge {
  from: Point;
  to: Point;
  /** Metade da largura em que dá para pisar. */
  half: number;
}

/** Mantém o ponto sobre alguma plataforma ou ponte, voltando à beira mais próxima. */
export function keepOnWalkways(
  point: Point,
  platforms: readonly Ellipse[],
  bridges: readonly Bridge[],
): Point {
  let nearest = keepInsideAny(point, platforms);
  if (nearest === point) return point;
  let shortest = Math.hypot(nearest.x - point.x, nearest.y - point.y);
  for (const { from, to, half } of bridges) {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const along = ((point.x - from.x) * dx + (point.y - from.y) * dy) / (dx * dx + dy * dy);
    const k = Math.max(0, Math.min(1, along));
    const middle = { x: from.x + dx * k, y: from.y + dy * k };
    const distance = Math.hypot(point.x - middle.x, point.y - middle.y);
    if (distance <= half) return point;
    if (distance - half >= shortest) continue;
    shortest = distance - half;
    nearest = {
      x: middle.x + ((point.x - middle.x) * half) / distance,
      y: middle.y + ((point.y - middle.y) * half) / distance,
    };
  }
  return nearest;
}

/** Trechos em que dá para andar ao longo de caminhos desenhados, com uma folga em cada lado. */
export const bridgesAlong = (
  paths: readonly { width: number; points: readonly (readonly [number, number])[] }[],
  margin: number,
): Bridge[] =>
  paths.flatMap(({ width, points }) =>
    points.slice(1).map((to, i) => {
      const from = points[i] ?? to;
      return {
        from: { x: from[0], y: from[1] },
        to: { x: to[0], y: to[1] },
        half: width / 2 - margin,
      };
    }),
  );

/** A mesma área com uma folga por dentro da borda. */
export const inset = ({ x, y, rx, ry }: Ellipse, margin: number): Ellipse => ({
  x,
  y,
  rx: rx - margin,
  ry: ry - margin * 0.7,
});
