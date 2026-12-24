import type { Point } from '@/core/movement/ellipse';

export interface Ring {
  center: Point;
  rx: number;
  ry: number;
  slices: number;
}

const TURN = Math.PI * 2;

/** Quão longe do meio o ponto está: 1 é a beirada. */
export const farIn = ({ center, rx, ry }: Ring, { x, y }: Point): number =>
  Math.hypot((x - center.x) / rx, (y - center.y) / ry);

/** Em qual fatia o ponto está. */
export function sliceAt({ center, rx, ry, slices }: Ring, { x, y }: Point): number {
  const angle = Math.atan2((y - center.y) / ry, (x - center.x) / rx);
  return Math.floor((((angle + TURN) % TURN) / TURN) * slices) % slices;
}

/** O meio de uma fatia. */
export function middleOf({ center, rx, ry, slices }: Ring, slice: number, far = 0.62): Point {
  const angle = ((slice + 0.5) / slices) * TURN;
  return { x: center.x + Math.cos(angle) * rx * far, y: center.y + Math.sin(angle) * ry * far };
}

/** O contorno de uma fatia. `spread` maior que 1 passa das bordas, para o aviso se fechar. */
export function outlineOf(ring: Ring, slice: number, spread = 1, grow = 1): Point[] {
  const { center, rx, ry, slices } = ring;
  const half = (TURN / slices / 2) * spread;
  const middle = ((slice + 0.5) / slices) * TURN;
  const points: Point[] = [{ ...center }];
  for (let i = 0; i <= 10; i++) {
    const angle = middle - half + (half * 2 * i) / 10;
    points.push({
      x: center.x + Math.cos(angle) * rx * grow,
      y: center.y + Math.sin(angle) * ry * grow,
    });
  }
  return points;
}

export function keepInRing(ring: Ring, point: Point, most = 0.93): Point {
  const far = farIn(ring, point);
  if (far <= most) return { x: point.x, y: point.y };
  const { center } = ring;
  return {
    x: center.x + ((point.x - center.x) * most) / far,
    y: center.y + ((point.y - center.y) * most) / far,
  };
}

/** A fatia inteira mais perto que ainda está no lugar. */
export function nearestWhole(
  ring: Ring,
  from: number,
  isGone: (slice: number) => boolean,
): number | null {
  for (let step = 1; step <= ring.slices / 2; step++)
    for (const side of [1, -1]) {
      const slice = (from + side * step + ring.slices) % ring.slices;
      if (!isGone(slice)) return slice;
    }
  return null;
}

/** Escolhe a próxima fatia a cortar: a do herói ou uma vizinha, sem passar do limite. */
export function nextCut(
  ring: Ring,
  hero: number,
  gone: readonly number[],
  most: number,
  random: () => number = Math.random,
): number | null {
  if (gone.length >= most) return null;
  const turn = random();
  const order = turn < 0.6 ? [0, 1, -1] : turn < 0.8 ? [1, 0, -1] : [-1, 0, 1];
  for (const step of order) {
    const slice = (hero + step + ring.slices) % ring.slices;
    if (!gone.includes(slice)) return slice;
  }
  return null;
}
