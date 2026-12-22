import { describe, expect, it } from 'vitest';
import { OASIS, TREASURES } from '@/content/maps/oasis';
import { oasisNpcs } from '@/content/npcs/oasis';
import type { Point } from '@/core/movement/ellipse';
import { resolveOasisCollision } from './oasisLayout';

/** Anda em passos curtos, como o jogador, e devolve os lugares alcançados. */
function explore(people: readonly Point[]) {
  const seen = new Set<string>();
  const queue: Point[] = [OASIS.spawn];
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
      const at = resolveOasisCollision(next, people);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, reach: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < reach);
}

describe('oásis de sal', () => {
  it('dá para chegar a cada reflexo, morador e ao barco', () => {
    const reach = explore(oasisNpcs);
    for (const { hidden } of TREASURES) expect(reach(hidden, 24)).toBe(true);
    for (const npc of oasisNpcs) expect(reach(npc, 32)).toBe(true);
    expect(reach({ x: OASIS.sandBoat.x - 34, y: OASIS.sandBoat.y - 22 }, 38)).toBe(true);
  });

  it('depois da festa, todos continuam ao alcance', () => {
    const party = oasisNpcs.map((npc) => npc.party);
    const reach = explore(party);
    for (const spot of party) expect(reach(spot, 32)).toBe(true);
  });
});
