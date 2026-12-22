import { describe, expect, it } from 'vitest';
import { AMBARRA, MIRRORS } from '@/content/maps/ambarra';
import { DUNE_ENEMIES, DUNES, SHELTERS } from '@/content/maps/dunes';
import { ambarraNpcs } from '@/content/npcs/ambarra';
import type { Point } from '@/core/movement/ellipse';
import { leeOf } from '@/core/movement/wind';
import {
  isOnRock,
  MIRROR_FOOT,
  resolveAmbarraCollision,
  resolveDunesCollision,
} from './ambarraLayout';

/** Anda em passos curtos e devolve se dá para chegar perto de um ponto. */
function explore(from: Point, resolve: (point: Point) => Point) {
  const seen = new Set<string>();
  const spots: Point[] = [];
  const queue: Point[] = [from];
  while (queue.length) {
    const { x, y } = queue.pop() as Point;
    for (const [dx, dy] of [
      [6, 0],
      [-6, 0],
      [0, 6],
      [0, -6],
    ] as const) {
      const next = { x: x + dx, y: y + dy };
      const id = `${next.x},${next.y}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const at = resolve(next);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      spots.push(next);
      queue.push(next);
    }
  }
  return (point: Point, reach: number) =>
    spots.some(({ x, y }) => Math.hypot(x - point.x, y - point.y) < reach);
}

describe('planta de Âmbarra', () => {
  it('o deserto leva da semente ao portão, com chão firme atrás de cada pilar', () => {
    const reach = explore(DUNES.spawn, resolveDunesCollision);
    expect(reach({ x: DUNES.gate.x, y: DUNES.gateY + 4 }, 9)).toBe(true);
    expect(reach(DUNES.gateSpawn, 9)).toBe(true);
    for (const shelter of SHELTERS)
      for (const direction of [1, -1] as const) {
        const spot = leeOf(shelter, direction);
        expect(isOnRock(spot), JSON.stringify(spot)).toBe(true);
        expect(reach(spot, 9)).toBe(true);
      }
    expect(DUNE_ENEMIES.filter((enemy) => !isOnRock(enemy))).toEqual([]);
  });

  it('a pé, dá para chegar a todos da cidade, aos espelhos e à saída', () => {
    const reach = explore(AMBARRA.spawn, resolveAmbarraCollision);
    const spots = [
      ...ambarraNpcs,
      ...MIRRORS.map(({ x, y }) => ({ x, y: y + MIRROR_FOOT })),
      AMBARRA.prayer,
      AMBARRA.statue,
      { x: 500, y: AMBARRA.exitY + 6 },
    ];
    expect(spots.filter((spot) => !reach(spot, 34))).toEqual([]);
  });
});
