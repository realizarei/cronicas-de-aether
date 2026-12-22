import type { Ellipse, Point } from './ellipse';

const SAMPLES = 720;

/**
 * Espalha `count` pontos por um arco de elipse com a mesma distância entre vizinhos.
 * Ângulos em graus: 0 é a direita e 90 é embaixo, como na tela.
 */
export function spreadOnArc(ellipse: Ellipse, from: number, to: number, count: number): Point[] {
  const pointAt = (step: number): Point => {
    const angle = ((from + ((to - from) * step) / SAMPLES) * Math.PI) / 180;
    return {
      x: ellipse.x + Math.cos(angle) * ellipse.rx,
      y: ellipse.y + Math.sin(angle) * ellipse.ry,
    };
  };
  const path = Array.from({ length: SAMPLES + 1 }, (_, step) => pointAt(step));
  let total = 0;
  const walked = path.map((point, step) => {
    const previous = path[step - 1];
    if (previous) total += Math.hypot(point.x - previous.x, point.y - previous.y);
    return total;
  });
  return Array.from({ length: count }, (_, index) => {
    const target = count === 1 ? total / 2 : (total * index) / (count - 1);
    const step = walked.findIndex((distance) => distance >= target - 1e-6);
    const point = path[step] ?? pointAt(SAMPLES);
    return { x: Math.round(point.x), y: Math.round(point.y) };
  });
}

/** Índice do ponto mais próximo dentro do alcance, ou -1. */
export function nearestWithin(points: readonly Point[], from: Point, range: number): number {
  let best = -1;
  let bestDistance = range;
  points.forEach((point, index) => {
    const distance = Math.hypot(point.x - from.x, point.y - from.y);
    if (distance > bestDistance) return;
    best = index;
    bestDistance = distance;
  });
  return best;
}
