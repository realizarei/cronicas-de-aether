import { type Ellipse, keepOutside, type Point } from '../movement/ellipse';
import type { Rect } from '../movement/rect';

/** Coisa redonda que rola, bate e volta. Velocidade em pixels por segundo. */
export interface Ball extends Point {
  vx: number;
  vy: number;
}

export interface Table {
  bounds: Rect;
  walls: readonly Ellipse[];
  /** Devolvem a bola mais rápida do que ela chegou. */
  bumpers: readonly Ellipse[];
}

export const ROLL = {
  kick: 330,
  max: 420,
  /** Abaixo disto ela para. */
  stop: 16,
  /** Quanto a areia e a água seguram, por segundo. */
  sandDrag: 1.05,
  waterDrag: 0.6,
  wallBounce: 0.82,
  bumperBounce: 1.35,
};
const BUMPER_MIN = 250;

export const speedOf = ({ vx, vy }: Ball) => Math.hypot(vx, vy);

function bounce(ball: Ball, nx: number, ny: number, gain: number, least = 0): Ball {
  const into = ball.vx * nx + ball.vy * ny;
  if (into >= 0) return ball;
  const vx = ball.vx - 2 * into * nx;
  const vy = ball.vy - 2 * into * ny;
  const speed = Math.hypot(vx, vy) || 1;
  const next = Math.min(ROLL.max, Math.max(least, speed * gain));
  return { ...ball, vx: (vx / speed) * next, vy: (vy / speed) * next };
}

function hitEllipse(ball: Ball, thing: Ellipse, gain: number, least?: number): Ball | null {
  const dx = (ball.x - thing.x) / thing.rx;
  const dy = (ball.y - thing.y) / thing.ry;
  if (Math.hypot(dx, dy) >= 1) return null;
  const [nx, ny] = [dx / thing.rx, dy / thing.ry];
  const size = Math.hypot(nx, ny) || 1;
  return { ...bounce(ball, nx / size, ny / size, gain, least), ...keepOutside(ball, thing) };
}

/** Avança a bola um instante e diz no que ela bateu. */
export function rollBall(
  ball: Ball,
  deltaMs: number,
  { bounds, walls, bumpers }: Table,
  drag: number,
): { ball: Ball; hit: 'wall' | Ellipse | null } {
  const dt = deltaMs / 1000;
  const slow = Math.exp(-drag * dt);
  let next: Ball = {
    x: ball.x + ball.vx * dt,
    y: ball.y + ball.vy * dt,
    vx: ball.vx * slow,
    vy: ball.vy * slow,
  };
  let hit: 'wall' | Ellipse | null = null;
  for (const [over, nx, ny] of [
    [next.x < bounds.left, 1, 0],
    [next.x > bounds.right, -1, 0],
    [next.y < bounds.top, 0, 1],
    [next.y > bounds.bottom, 0, -1],
  ] as const) {
    if (!over) continue;
    next = bounce(next, nx, ny, ROLL.wallBounce);
    hit = 'wall';
  }
  next.x = Math.min(bounds.right, Math.max(bounds.left, next.x));
  next.y = Math.min(bounds.bottom, Math.max(bounds.top, next.y));
  for (const wall of walls) {
    const after = hitEllipse(next, wall, ROLL.wallBounce);
    if (after) [next, hit] = [after, 'wall'];
  }
  for (const bumper of bumpers) {
    const after = hitEllipse(next, bumper, ROLL.bumperBounce, BUMPER_MIN);
    if (after) [next, hit] = [after, bumper];
  }
  if (speedOf(next) < ROLL.stop) next = { ...next, vx: 0, vy: 0 };
  return { ball: next, hit };
}

const HELP = { angle: 0.5, range: 330 };

/** Direção da pancada, com uma ajudinha quando ela já ia quase no alvo. */
export function aimKick(from: Point, ball: Point, goals: readonly Point[]): number {
  const angle = Math.atan2(ball.y - from.y, ball.x - from.x);
  let best = angle;
  let gap = HELP.angle;
  for (const goal of goals) {
    const [dx, dy] = [goal.x - ball.x, goal.y - ball.y];
    if (Math.hypot(dx, dy) > HELP.range) continue;
    const to = Math.atan2(dy, dx);
    const off = Math.abs(Math.atan2(Math.sin(to - angle), Math.cos(to - angle)));
    if (off >= gap) continue;
    [best, gap] = [to, off];
  }
  return best;
}
