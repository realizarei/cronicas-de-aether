import { describe, expect, it } from 'vitest';
import { CARAVAN } from '@/content/maps/caravan';
import { caravanNpcs } from '@/content/npcs/caravan';
import type { Point } from '@/core/movement/ellipse';
import { resolveCaravanCollision } from './caravanLayout';

describe('caravançará', () => {
  it('dá para chegar a todo mundo, à almofada e à escada', () => {
    const seen = new Set<string>();
    const queue: Point[] = [CARAVAN.spawn];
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
        const at = resolveCaravanCollision(next);
        if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
        seen.add(id);
        queue.push(next);
      }
    }
    const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
    const reach = (point: Point, far: number) =>
      spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
    for (const npc of caravanNpcs) expect(reach(npc, 32)).toBe(true);
    expect(reach(CARAVAN.seat, 24)).toBe(true);
    expect(reach({ x: CARAVAN.ladder.x, y: CARAVAN.ladder.y + 14 }, 24)).toBe(true);
  });
});
