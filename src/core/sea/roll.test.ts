import { describe, expect, it } from 'vitest';
import { aimKick, type Ball, ROLL, rollBall, speedOf, type Table } from './roll';

const table: Table = {
  bounds: { left: 0, right: 400, top: 0, bottom: 400 },
  walls: [{ x: 200, y: 200, rx: 30, ry: 20 }],
  bumpers: [{ x: 200, y: 60, rx: 20, ry: 12 }],
};
const run = (ball: Ball, drag: number, ms = 9000) => {
  let now = ball;
  for (let t = 0; t < ms; t += 16) now = rollBall(now, 16, table, drag).ball;
  return now;
};

describe('ouriço rolando', () => {
  it('para sozinho e vai mais longe na água', () => {
    const start = { x: 20, y: 350, vx: ROLL.kick * 0.5, vy: 0 };
    const [sand, water] = [run(start, ROLL.sandDrag), run(start, ROLL.waterDrag)];
    expect(speedOf(sand)).toBe(0);
    expect(speedOf(water)).toBe(0);
    expect(water.x).toBeGreaterThan(sand.x + 40);
  });

  it('nunca sai da mesa nem atravessa parede', () => {
    for (let a = 0; a < 40; a++) {
      let ball: Ball = { x: 100, y: 200, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420 };
      for (let i = 0; i < 300; i++) {
        ball = rollBall(ball, 50, table, 0.6).ball;
        expect(ball.x >= 0 && ball.x <= 400 && ball.y >= 0 && ball.y <= 400).toBe(true);
        expect(Math.hypot((ball.x - 200) / 30, (ball.y - 200) / 20)).toBeGreaterThan(0.99);
      }
    }
  });

  it('volta mais rápido da anêmona e mais devagar da parede', () => {
    const up = rollBall({ x: 200, y: 73, vx: 0, vy: -200 }, 16, table, 0);
    expect(up.ball.vy).toBeGreaterThan(200);
    const side = rollBall({ x: 399, y: 300, vx: 200, vy: 0 }, 16, table, 0);
    expect(side.ball.vx).toBeCloseTo(-164);
    expect(side.hit).toBe('wall');
  });

  it('ajuda só quem já mirava quase no alvo', () => {
    const goal = [{ x: 200, y: 20 }];
    expect(aimKick({ x: 0, y: 0 }, { x: 50, y: 0 }, goal)).toBeCloseTo(Math.atan2(20, 150));
    expect(aimKick({ x: 50, y: 50 }, { x: 50, y: 0 }, goal)).toBeCloseTo(-Math.PI / 2);
  });
});
