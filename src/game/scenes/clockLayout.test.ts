import { describe, expect, it } from 'vitest';
import { HORAVA } from '@/content/maps/horava';
import { horavaNpcs } from '@/content/npcs/horava';
import type { Point } from '@/core/movement/ellipse';
import { resolveClockCollision } from './clockLayout';

function explore(start: Point, isBlocked: boolean) {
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
      const at = resolveClockCollision(next, isBlocked);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, far: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
}

describe('horavã', () => {
  it.each([false, true])(
    'dá para chegar a todo mundo, com a escada fechada ou não',
    (isBlocked) => {
      const reaches = explore(HORAVA.spawn, isBlocked);
      for (const npc of horavaNpcs) expect(reaches(npc, 34)).toBe(true);
      for (const spot of [HORAVA.bench, HORAVA.tower]) expect(reaches(spot, 40)).toBe(true);
    },
  );

  it('com as caixas, ninguém passa pela escada', () => {
    expect(explore(HORAVA.spawn, true)(HORAVA.crates, 16)).toBe(false);
  });
});
