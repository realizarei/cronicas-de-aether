import { describe, expect, it } from 'vitest';
import { BELLS, BRASAFORTE } from '@/content/maps/brasaforte';
import { brasaNpcs } from '@/content/npcs/brasaforte';
import type { Point } from '@/core/movement/ellipse';
import { resolveBrasaCollision } from './brasaLayout';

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
      const at = resolveBrasaCollision(next);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, far: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
}

describe('brasaforte', () => {
  it('dá para chegar a todo mundo e a tudo o que importa', () => {
    const reaches = explore(BRASAFORTE.spawn);
    for (const npc of brasaNpcs) expect(reaches(npc, 34)).toBe(true);
    for (const bell of [...BELLS, BRASAFORTE.teo]) expect(reaches(bell, 34)).toBe(true);
    for (const spot of [BRASAFORTE.oldForge, BRASAFORTE.lift, BRASAFORTE.camp])
      expect(reaches(spot, 40)).toBe(true);
  });
});
