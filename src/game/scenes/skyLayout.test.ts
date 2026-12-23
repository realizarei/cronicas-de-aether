import { describe, expect, it } from 'vitest';
import { ALTORAIO } from '@/content/maps/altoraio';
import { altoraioNpcs } from '@/content/npcs/altoraio';
import type { Point } from '@/core/movement/ellipse';
import { resolveSkyCollision } from './skyLayout';

/** Anda pela cidade inteira a partir da chegada. */
function explore(start: Point) {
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
      const at = resolveSkyCollision(next);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, far: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
}

describe('altoraio', () => {
  const reaches = explore(ALTORAIO.spawn);

  it('dá para chegar a todo mundo e a tudo o que importa', () => {
    for (const npc of altoraioNpcs) expect(reaches(npc, 34)).toBe(true);
    for (const spot of [ALTORAIO.dock, ALTORAIO.box, ALTORAIO.ledge])
      expect(reaches(spot, 34)).toBe(true);
  });

  it('a ilhota solta é só de quem plana', () => {
    expect(reaches(ALTORAIO.islet, 60)).toBe(false);
  });
});
