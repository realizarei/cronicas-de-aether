import { describe, expect, it } from 'vitest';
import { FORGE, LEVER, MINE, MINE_ENEMIES, MINE_VENTS, STOPS } from '@/content/maps/mine';
import type { Point } from '@/core/movement/ellipse';
import { resolveForgeCollision, resolveMineCollision } from './mineLayout';

/** Anda em passos curtos, como o jogador, e devolve os lugares alcançados. */
function explore(start: Point, resolve: (point: Point) => Point) {
  const seen = new Set<string>();
  const queue: Point[] = [start];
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
      const at = resolve(next);
      if (Math.hypot(at.x - next.x, at.y - next.y) > 0.5) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  const spots = [...seen].map((id) => id.split(',').map(Number) as [number, number]);
  return (point: Point, reach: number) =>
    spots.some(([x, y]) => Math.hypot(x - point.x, y - point.y) < reach);
}

describe('mina do coração', () => {
  const top = explore(MINE.spawn, resolveMineCollision);
  const island = explore(STOPS.ilha.off, resolveMineCollision);
  const deep = explore(STOPS.fundo.off, resolveMineCollision);

  it('só o carrinho atravessa o abismo', () => {
    expect(top(STOPS.mirante.off, 10)).toBe(true);
    expect(top(STOPS.ilha.off, 40)).toBe(false);
    expect(top(STOPS.fundo.off, 40)).toBe(false);
    expect(island(LEVER, 30)).toBe(true);
    expect(island(STOPS.fundo.off, 40)).toBe(false);
  });

  it('do fundo se chega à saída', () => {
    expect(deep({ x: 300, y: MINE.exitY }, 12)).toBe(true);
    expect(deep(MINE.returnSpawn, 10)).toBe(true);
  });

  it('todo inimigo e todo respiro ficam ao alcance', () => {
    for (const spot of [...MINE_ENEMIES, ...MINE_VENTS])
      expect(top(spot, 24) || island(spot, 24) || deep(spot, 24)).toBe(true);
  });

  it('o corredor do coração leva ao salão e à saída', () => {
    const chamber = explore(FORGE.spawn, resolveForgeCollision);
    expect(chamber({ x: FORGE.arena.x, y: FORGE.exitY }, 12)).toBe(true);
    expect(chamber(FORGE.arena, 10)).toBe(true);
  });
});
