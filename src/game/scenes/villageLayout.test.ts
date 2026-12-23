import { describe, expect, it } from 'vitest';
import { AURORA } from '@/content/maps/aurora';
import { auroraNpcs } from '@/content/npcs/aurora';
import type { Point } from '@/core/movement/ellipse';
import { resolveVillageCollision } from './villageLayout';

const CELL = 8;
const moved = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Todo lugar aonde dá para ir a pé a partir de um ponto. */
function walkable(from: Point, gateOpen: boolean): Set<string> {
  const seen = new Set<string>();
  const queue = [{ x: Math.round(from.x / CELL), y: Math.round(from.y / CELL) }];
  while (queue.length) {
    const cell = queue.pop();
    if (!cell || seen.has(`${cell.x},${cell.y}`)) continue;
    const at = { x: cell.x * CELL, y: cell.y * CELL };
    if (moved(at, resolveVillageCollision(at, gateOpen)) > 0.5) continue;
    seen.add(`${cell.x},${cell.y}`);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const)
      queue.push({ x: cell.x + dx, y: cell.y + dy });
  }
  return seen;
}
const reaches = (cells: Set<string>, { x, y }: Point, range: number) =>
  [...cells].some((cell) => {
    const [cx = 0, cy = 0] = cell.split(',').map(Number);
    return Math.hypot(cx * CELL - x, cy * CELL - y) < range;
  });

describe('vila de aurora', () => {
  const closed = walkable(AURORA.spawn, false);

  it('ninguém nasce preso', () => {
    for (const spot of [AURORA.spawn, AURORA.gateSpawn])
      expect(moved(spot, resolveVillageCollision(spot, true))).toBe(0);
  });

  it('dá para chegar perto de todo morador, inclusive no alto da escadaria', () => {
    for (const npc of auroraNpcs) expect(reaches(closed, npc, 30), npc.id).toBe(true);
  });

  it('o portão só deixa passar aberto', () => {
    const exit = { x: AURORA.gate.x, y: AURORA.gateY + 6 };
    expect(reaches(closed, exit, 10)).toBe(false);
    expect(reaches(walkable(AURORA.spawn, true), exit, 10)).toBe(true);
  });

  it('o penhasco e o riacho não se atravessam a pé', () => {
    expect(
      moved({ x: 300, y: 350 }, resolveVillageCollision({ x: 300, y: 350 }, true)),
    ).toBeGreaterThan(5);
    expect(
      moved({ x: 138, y: 600 }, resolveVillageCollision({ x: 138, y: 600 }, true)),
    ).toBeGreaterThan(5);
  });
});
