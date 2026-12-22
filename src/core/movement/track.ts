import type { Point } from './ellipse';

const STEPS = 14;

/** Passa uma curva suave por todos os pontos (Catmull-Rom). */
export function smoothTrack(points: readonly Point[]): Point[] {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))] as Point;
  const curve: Point[] = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const mix = (p: number, q: number, r: number, u: number) =>
        0.5 *
        (2 * q +
          (r - p) * t +
          (2 * p - 5 * q + 4 * r - u) * t * t +
          (3 * q - p - 3 * r + u) * t ** 3);
      curve.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) });
    }
  curve.push({ ...at(points.length - 1) });
  return curve;
}

/** Ponto a uma fração `k` do comprimento da linha, para o passo ser sempre igual. */
export function pointAlong(line: readonly Point[], k: number): Point {
  const lengths = line.slice(1).map((to, i) => {
    const from = line[i] as Point;
    return Math.hypot(to.x - from.x, to.y - from.y);
  });
  let left = Math.max(0, Math.min(1, k)) * lengths.reduce((sum, length) => sum + length, 0);
  for (const [i, length] of lengths.entries()) {
    const [from, to] = [line[i] as Point, line[i + 1] as Point];
    if (left <= length && length > 0) {
      const t = left / length;
      return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
    }
    left -= length;
  }
  return { ...(line.at(-1) as Point) };
}
