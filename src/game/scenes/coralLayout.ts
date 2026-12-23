import { ANEMONES, CORAL_PROPS, CORAL_VILLAGE, KNOTS, TERRACES } from '@/content/maps/coralVillage';
import { coralNpcs } from '@/content/npcs/coralVillage';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import type { Table } from '@/core/sea/roll';

const HOUSE_FEET = { rx: 56, ry: 20, up: 14 };
const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  bulb: { rx: 8, ry: 5, up: 3 },
  kelp: { rx: 18, ry: 7, up: 4 },
  brain: { rx: 32, ry: 11, up: 8 },
  table: { rx: 18, ry: 8, up: 5 },
};
const at = ({ x, y }: Point, { rx, ry, up }: { rx: number; ry: number; up: number }): Ellipse => ({
  x,
  y: y - up,
  rx,
  ry,
});

const scenery: readonly Ellipse[] = [
  ...CORAL_PROPS.map((prop) => at(prop, FEET[prop.kind] ?? HOUSE_FEET)),
  at(CORAL_VILLAGE.house, { rx: 80, ry: 28, up: 18 }),
  at(CORAL_VILLAGE.sprout, { rx: 24, ry: 9, up: 6 }),
];
const people = coralNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 }));
const knots = KNOTS.map((knot) => at(knot, { rx: 32, ry: 12, up: 8 }));
export const BUMPERS: readonly Ellipse[] = ANEMONES.map((spot) =>
  at(spot, { rx: 24, ry: 13, up: 8 }),
);

const grow = (things: readonly Ellipse[], by: number): Ellipse[] =>
  things.map(({ x, y, rx, ry }) => ({ x, y, rx: rx + by, ry: ry + by * 0.6 }));

/** A mesa em que os ouriços rolam. Os nós ficam de fora: quem cuida deles é a batida. */
const { bounds } = CORAL_VILLAGE;
export const URCHIN_TABLE: Table = {
  bounds: { ...bounds, top: bounds.top + 60 },
  walls: grow([...scenery, ...people], 9),
  bumpers: grow(BUMPERS, 9),
};

export function resolveCoralCollision(point: Point): Point {
  let position = keepInsideRect(point, bounds);
  for (const thing of [...scenery, ...people, ...knots, ...BUMPERS])
    position = keepOutside(position, thing);
  return keepInsideRect(position, bounds);
}

/** Em cima de um terraço, a cheia não alcança. */
export const isOnTerrace = (point: Point): boolean =>
  TERRACES.some(({ x, y, rx, ry }) => Math.hypot((point.x - x) / rx, (point.y - y) / ry) < 1);
