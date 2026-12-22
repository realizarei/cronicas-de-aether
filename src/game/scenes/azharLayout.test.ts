import { describe, expect, it } from 'vitest';
import { AZHAR, SPLINTERS } from '@/content/maps/azhar';
import type { Point } from '@/core/movement/ellipse';
import { isOffAzhar, resolveAzharCollision } from './azharLayout';

function explore(start: Point, done: readonly string[]) {
  const seen = new Set<string>();
  const queue: Point[] = [start];
  while (queue.length) {
    const { x, y } = queue.pop() as Point;
    for (const [dx, dy] of [
      [8, 0],
      [-8, 0],
      [0, 8],
      [0, -8],
    ] as const) {
      const next = { x: x + dx, y: y + dy };
      const id = `${next.x},${next.y}`;
      if (seen.has(id)) continue;
      const at = resolveAzharCollision(next, done);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, far: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
}

describe('subida por azhar', () => {
  it('cada farpa abre só o trecho seguinte', () => {
    const [hand, shoulder, brow] = SPLINTERS;
    if (!hand || !shoulder || !brow) throw new Error('faltam farpas');
    const first = explore(AZHAR.spawn, []);
    expect(first(hand, 34)).toBe(true);
    expect(first(shoulder, 60)).toBe(false);
    const second = explore(AZHAR.spawn, ['mao']);
    expect(second(AZHAR.pool, 40)).toBe(true);
    expect(second(shoulder, 34)).toBe(true);
    expect(second(brow, 60)).toBe(false);
    expect(explore(AZHAR.spawn, ['mao', 'ombro'])(brow, 34)).toBe(true);
  });

  it('recomeça sempre em chão firme', () => {
    for (const { start } of SPLINTERS) expect(isOffAzhar(start)).toBe(false);
  });
});
