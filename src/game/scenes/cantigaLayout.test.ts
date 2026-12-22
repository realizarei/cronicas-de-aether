import { describe, expect, it } from 'vitest';
import { BELLS, CANTIGA, CANTIGA_FERRIES, FIREFLIES } from '@/content/maps/cantiga';
import { cantigaNpcs } from '@/content/npcs/cantiga';
import type { Point } from '@/core/movement/ellipse';
import { resolveCantigaCollision } from './cantigaLayout';

/** Anda em passos curtos a partir da chegada e devolve se dá para chegar perto de um ponto. */
function explore(people: readonly Point[], side: 0 | 1 | 'both') {
  const docks = CANTIGA_FERRIES.flatMap(({ ends }) => (side === 'both' ? ends : [ends[side]]));
  const seen = new Set<string>();
  const spots: Point[] = [];
  const queue: Point[] = [CANTIGA.spawn];
  while (queue.length) {
    const { x, y } = queue.pop() as Point;
    for (const [dx, dy] of [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ] as const) {
      const next = { x: x + dx, y: y + dy };
      const id = `${next.x},${next.y}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const at = resolveCantigaCollision(next, people, docks);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      spots.push(next);
      queue.push(next);
    }
  }
  return (point: Point, reach: number) =>
    spots.some(({ x, y }) => Math.hypot(x - point.x, y - point.y) < reach);
}

describe('planta de Cantiga', () => {
  it('a pé, dá para chegar às duas folhas e a tudo que não é a ilha do Joca', () => {
    const reach = explore(cantigaNpcs, 'both');
    for (const { ends } of CANTIGA_FERRIES) {
      expect(reach(ends[0], 8) || reach(ends[1], 8)).toBe(true);
    }
    for (const spot of [...BELLS, CANTIGA.singer, CANTIGA.post]) expect(reach(spot, 22)).toBe(true);
    const home = cantigaNpcs.filter(({ id }) => id !== 'joca');
    for (const person of home) expect(reach(person, 24)).toBe(true);
    // Só se chega ao Joca de folha.
    expect(reach({ x: 170, y: 712 }, 10)).toBe(false);
  });

  it('cada ponta das folhas e cada vaga-lume fica em lugar livre', () => {
    const docks = CANTIGA_FERRIES.flatMap(({ ends }) => ends);
    const spots = [...docks, ...docks.map(({ shore }) => shore), ...FIREFLIES];
    const stuck = spots.filter((spot) => {
      const { x, y } = resolveCantigaCollision(spot, cantigaNpcs, docks);
      return Math.hypot(x - spot.x, y - spot.y) > 6;
    });
    expect(stuck).toEqual([]);
  });

  it('na noite da canção, o lugar de quem canta fica livre', () => {
    const night = cantigaNpcs.map((npc) => npc.night);
    const { x, y } = resolveCantigaCollision(CANTIGA.singer, night, []);
    expect(Math.hypot(x - CANTIGA.singer.x, y - CANTIGA.singer.y)).toBeLessThan(0.5);
  });
});
