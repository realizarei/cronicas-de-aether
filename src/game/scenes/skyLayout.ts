import { SKY_PATHS, SKY_PROPS, SKY_ROOMS } from '@/content/maps/altoraio';
import { altoraioNpcs } from '@/content/npcs/altoraio';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  council: { rx: 140, ry: 20, up: 12 },
  'wind-house': { rx: 48, ry: 16, up: 12 },
  nest: { rx: 84, ry: 26, up: 22 },
  'letter-box': { rx: 26, ry: 9, up: 6 },
  'kite-rack': { rx: 32, ry: 5, up: 3 },
  vane: { rx: 10, ry: 5, up: 4 },
  mooring: { rx: 16, ry: 7, up: 6 },
  'wind-lamp': { rx: 6, ry: 4, up: 2 },
};
const things: Ellipse[] = [
  ...SKY_PROPS.flatMap(({ kind, x, y }) => {
    const feet = FEET[kind];
    return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
  }),
  ...altoraioNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
];
const rooms = SKY_ROOMS.map((room) => inset(room, 12));
const paths = bridgesAlong(SKY_PATHS, 13);

/** Mantém quem anda em cima das ilhas e das pontes, em volta das coisas. */
export function resolveSkyCollision(point: Point): Point {
  let position = keepOnWalkways(point, rooms, paths);
  for (const thing of things) position = keepOutside(position, thing);
  return keepOnWalkways(position, rooms, paths);
}
