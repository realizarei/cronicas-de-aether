import { describe, expect, it } from 'vitest';
import { nearestWithin, spreadOnArc } from './arc';

const ellipse = { x: 100, y: 100, rx: 80, ry: 40 };

describe('spreadOnArc', () => {
  it('começa e termina nas pontas do arco', () => {
    const points = spreadOnArc(ellipse, 0, 180, 5);
    expect(points[0]).toEqual({ x: 180, y: 100 });
    expect(points[2]).toEqual({ x: 100, y: 140 });
    expect(points[4]).toEqual({ x: 20, y: 100 });
  });

  it('mantém a mesma distância entre vizinhos, mesmo na elipse achatada', () => {
    const points = spreadOnArc({ x: 0, y: 0, rx: 205, ry: 100 }, -45, 225, 14);
    const gaps = points.flatMap((point, i) => {
      const next = points[i + 1];
      return next ? [Math.hypot(next.x - point.x, next.y - point.y)] : [];
    });
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(4);
  });

  it('põe um ponto sozinho no meio', () => {
    expect(spreadOnArc(ellipse, 0, 180, 1)).toEqual([{ x: 100, y: 140 }]);
  });
});

describe('nearestWithin', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
  ];

  it('acha o mais próximo', () => {
    expect(nearestWithin(points, { x: 7, y: 0 }, 20)).toBe(1);
  });

  it('ignora o que está fora do alcance', () => {
    expect(nearestWithin(points, { x: 50, y: 0 }, 20)).toBe(-1);
  });
});
