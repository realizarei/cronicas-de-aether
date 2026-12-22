import { describe, expect, it } from 'vitest';
import { ROOT_COCOONS, ROOT_ENEMIES, ROOT_GATES, ROOTS } from '@/content/maps/roots';
import type { Point } from '@/core/movement/ellipse';
import { resolveRootsCollision } from './rootsLayout';

const everyBulb = ROOT_GATES.flatMap(({ bulbs }) => bulbs.map(({ id }) => id));

/** Anda em passos curtos, como o jogador, e devolve os lugares alcançados. */
function explore(done: readonly string[]) {
  const seen = new Set<string>();
  const queue: Point[] = [ROOTS.spawn];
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
      const at = resolveRootsCollision(next, done);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, reach: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < reach);
}

describe('cavernas das raízes', () => {
  it('só deixa passar de cada tranca depois dos bulbos dela', () => {
    const [first, second] = ROOT_GATES;
    if (!first || !second) throw new Error('faltam trancas');
    const ids = first.bulbs.map(({ id }) => id);
    const start = explore([]);
    for (const bulb of first.bulbs) expect(start(bulb, 30)).toBe(true);
    for (const bulb of second.bulbs) expect(start(bulb, 30)).toBe(false);
    const middle = explore(ids);
    for (const bulb of second.bulbs) expect(middle(bulb, 30)).toBe(true);
    expect(middle({ x: 462, y: ROOTS.exitY }, 12)).toBe(false);
  });

  it('com tudo aberto, dá para chegar à saída, aos casulos e aos inimigos', () => {
    const reach = explore(everyBulb);
    expect(reach({ x: 462, y: ROOTS.exitY }, 12)).toBe(true);
    expect(reach(ROOTS.returnSpawn, 8)).toBe(true);
    expect(reach({ x: ROOTS.wayUp.x, y: ROOTS.wayUp.y + 10 }, 20)).toBe(true);
    for (const spot of [...ROOT_COCOONS, ...ROOT_ENEMIES]) expect(reach(spot, 32)).toBe(true);
  });
});
