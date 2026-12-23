import { ICE_PATHS, ICE_PROPS, ICE_ROOMS } from '@/content/maps/cristalys';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  'jarl-hall': { rx: 104, ry: 20, up: 14 },
  'ice-house': { rx: 46, ry: 16, up: 12 },
  statue: { rx: 26, ry: 9, up: 7 },
  'blue-fire': { rx: 8, ry: 5, up: 3 },
  crystal: { rx: 26, ry: 8, up: 6 },
  'snow-pine': { rx: 10, ry: 6, up: 4 },
};
const things: Ellipse[] = ICE_PROPS.flatMap(({ kind, x, y }) => {
  const feet = FEET[kind];
  return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
});
const rooms = ICE_ROOMS.map((room) => inset(room, 12));
const paths = bridgesAlong(ICE_PATHS, 13);
const [field, , , , dock] = rooms;
const outside = [field, dock].filter((room) => room !== undefined);

/** Com o portão trancado, só existe o lado de fora. */
export function resolveIceCollision(
  point: Point,
  isShut: boolean,
  people: readonly Point[] = [],
): Point {
  const [floors, ways] = isShut ? [outside, []] : [rooms, paths];
  let position = keepOnWalkways(point, floors, ways);
  for (const thing of things) position = keepOutside(position, thing);
  for (const { x, y } of people) position = keepOutside(position, { x, y: y - 2, rx: 13, ry: 7 });
  return keepOnWalkways(position, floors, ways);
}
