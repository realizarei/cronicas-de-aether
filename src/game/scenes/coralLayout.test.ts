import { describe, expect, it } from 'vitest';
import { CORAL_VILLAGE, KNOTS, TERRACES, URCHINS } from '@/content/maps/coralVillage';
import { coralNpcs, nacar } from '@/content/npcs/coralVillage';
import type { Point } from '@/core/movement/ellipse';
import { type Ball, ROLL, rollBall, speedOf } from '@/core/sea/roll';
import { isOnTerrace, resolveCoralCollision, URCHIN_TABLE } from './coralLayout';

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Dá uma pancada e diz quão perto do nó o ouriço passou. */
function closest(home: Point, knot: Point, angle: number, drag: number): number {
  let ball: Ball = {
    ...home,
    vx: Math.cos(angle) * ROLL.kick,
    vy: Math.sin(angle) * ROLL.kick,
  };
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i < 900 && speedOf(ball) > 0; i++) {
    ball = rollBall(ball, 8, URCHIN_TABLE, drag).ball;
    best = Math.min(best, gap(ball, { x: knot.x, y: knot.y - 8 }));
  }
  return best;
}

describe('vila de coral', () => {
  it('ninguém nasce dentro de nada', () => {
    for (const spot of [CORAL_VILLAGE.spawn, ...URCHINS, nacar])
      expect(gap(resolveCoralCollision(spot), spot)).toBeLessThan(1);
    expect(TERRACES.length).toBeGreaterThan(0);
    expect(isOnTerrace(coralNpcs[0] ?? CORAL_VILLAGE.spawn)).toBe(true);
    expect(isOnTerrace(CORAL_VILLAGE.house)).toBe(false);
  });

  it('todo nó pode ser acertado de algum ouriço com uma pancada só, até na seca', () => {
    for (const knot of KNOTS) {
      const best = Math.min(
        ...URCHINS.flatMap((home) =>
          Array.from({ length: 120 }, (_, i) =>
            closest(home, knot, (i / 120) * Math.PI * 2, ROLL.sandDrag),
          ),
        ),
      );
      expect(best, knot.id).toBeLessThan(28);
    }
  });
});
