import type { Point } from '../movement/ellipse';

export interface Mirror extends Point {
  tilt: '/' | '\\';
}

/** Para onde vai a luz depois de bater num espelho inclinado. */
export const reflect = ({ x, y }: Point, tilt: Mirror['tilt']): Point =>
  tilt === '/' ? { x: -y || 0, y: -x || 0 } : { x: y, y: x };

const ahead = (from: Point, way: Point, to: Point) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const along = dx * way.x + dy * way.y;
  return along > 0 && Math.abs(dx * way.y - dy * way.x) < 1 ? along : Number.POSITIVE_INFINITY;
};

/**
 * Segue um feixe que só anda na horizontal e na vertical. Devolve os pontos por onde ele passa
 * e se chegou ao alvo. Sem nada no caminho, ele se perde depois de `range`.
 */
export function traceBeam(
  from: Point,
  direction: Point,
  mirrors: readonly Mirror[],
  target: Point,
  range: number,
): { path: Point[]; arrived: boolean } {
  const path: Point[] = [{ x: from.x, y: from.y }];
  let at: Point = from;
  let way = direction;
  for (let bounce = 0; bounce <= mirrors.length * 2; bounce++) {
    const next = mirrors
      .map((mirror) => ({ mirror, far: ahead(at, way, mirror) }))
      .reduce<{ mirror?: Mirror; far: number }>((a, b) => (b.far < a.far ? b : a), {
        far: Number.POSITIVE_INFINITY,
      });
    const goal = ahead(at, way, target);
    if (goal <= next.far && goal < Number.POSITIVE_INFINITY) {
      path.push({ x: target.x, y: target.y });
      return { path, arrived: true };
    }
    if (!next.mirror) break;
    at = { x: next.mirror.x, y: next.mirror.y };
    path.push(at);
    way = reflect(way, next.mirror.tilt);
  }
  path.push({ x: at.x + way.x * range, y: at.y + way.y * range });
  return { path, arrived: false };
}
