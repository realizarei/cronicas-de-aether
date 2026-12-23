import { describe, expect, it } from 'vitest';
import { CRISTALYS } from '@/content/maps/cristalys';
import { cristalysNpcs } from '@/content/npcs/cristalys';
import type { Point } from '@/core/movement/ellipse';
import { resolveIceCollision } from './iceLayout';

function explore(start: Point, isShut: boolean) {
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
      const at = resolveIceCollision(next, isShut);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, far: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < far);
}

describe('cristalys', () => {
  it('com o portão aberto, dá para chegar a tudo', () => {
    const reaches = explore(CRISTALYS.spawn, false);
    for (const npc of cristalysNpcs) expect(reaches(npc, 36)).toBe(true);
    const { hatch, lake, camp, statue } = CRISTALYS;
    for (const spot of [hatch, lake, camp, statue]) expect(reaches(spot, 36)).toBe(true);
  });

  it('com ele trancado, só o lado de fora', () => {
    const reaches = explore(CRISTALYS.spawn, true);
    expect(reaches(CRISTALYS.statue, 36)).toBe(true);
    expect(reaches({ x: 614, y: 606 }, 40)).toBe(true);
    expect(reaches(CRISTALYS.camp, 60)).toBe(false);
  });
});
