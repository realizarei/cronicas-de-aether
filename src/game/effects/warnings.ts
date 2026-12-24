import * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { SQUASH } from '../combat/combatEffects';

const part = (share: number) => Math.max(0, Math.min(1, share));

/** Perigo redondo: a borda grossa se fecha até a hora do golpe. */
export function warnDisc(
  marks: Phaser.GameObjects.Graphics,
  { x, y }: Point,
  radius: number,
  share: number,
  color = 0xff8a9c,
): void {
  const k = part(share);
  const edge = radius * (1.9 - 0.9 * k);
  marks
    .fillStyle(color, 0.14 + k * 0.3)
    .fillEllipse(x, y, radius * 2, radius * 2 * SQUASH)
    .lineStyle(4, 0xffffff, 0.45 + k * 0.5)
    .strokeEllipse(x, y, edge * 2, edge * 2 * SQUASH);
}

/** Perigo em faixa: as duas bordas se juntam até a hora do golpe. */
export function warnLane(
  marks: Phaser.GameObjects.Graphics,
  from: Point,
  heading: Point,
  { long, half }: { long: number; half: number },
  share: number,
  color = 0xff8a9c,
): void {
  const k = part(share);
  const corner = (along: number, across: number) =>
    new Phaser.Math.Vector2(
      from.x + heading.x * along - heading.y * across,
      from.y + heading.y * along + heading.x * across,
    );
  const box = (wide: number) => [
    corner(0, -wide),
    corner(long, -wide),
    corner(long, wide),
    corner(0, wide),
  ];
  marks.fillStyle(color, 0.12 + k * 0.28).fillPoints(box(half), true);
  marks.lineStyle(3, 0xffffff, 0.45 + k * 0.5).strokePoints(box(half * (1.8 - 0.8 * k)), true);
}

/** Um ponto dentro de uma faixa. */
export function isInLane(
  point: Point,
  from: Point,
  heading: Point,
  { long, half }: { long: number; half: number },
): boolean {
  const [dx, dy] = [point.x - from.x, point.y - from.y];
  const along = dx * heading.x + dy * heading.y;
  return along > -8 && along < long && Math.abs(dx * heading.y - dy * heading.x) < half;
}

export const isInDisc = (point: Point, at: Point, radius: number): boolean =>
  Math.hypot(point.x - at.x, (point.y - at.y) / SQUASH) < radius;

export const headingTo = (from: Point, to: Point): Point => {
  const far = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / far, y: (to.y - from.y) / far };
};
