import { BRASA_PATHS, BRASA_PROPS, BRASA_ROOMS } from '@/content/maps/brasaforte';
import { brasaNpcs } from '@/content/npcs/brasaforte';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  'great-forge': { rx: 150, ry: 34, up: 14 },
  'old-forge': { rx: 88, ry: 22, up: 12 },
  'iron-house': { rx: 60, ry: 18, up: 12 },
  'smith-stall': { rx: 56, ry: 13, up: 8 },
  'fire-bowl': { rx: 11, ry: 6, up: 4 },
  bell: { rx: 12, ry: 6, up: 3 },
  'bell-empty': { rx: 12, ry: 6, up: 3 },
};
const things: Ellipse[] = [
  ...BRASA_PROPS.flatMap(({ kind, x, y }) => {
    const feet = FEET[kind];
    return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
  }),
  ...brasaNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
];
const rooms = BRASA_ROOMS.map((room) => inset(room, 14));
const paths = bridgesAlong(BRASA_PATHS, 14);

/** Mantém quem anda em cima das chapas, em volta das coisas. */
export function resolveBrasaCollision(point: Point): Point {
  let position = keepOnWalkways(point, rooms, paths);
  for (const thing of things) position = keepOutside(position, thing);
  return keepOnWalkways(position, rooms, paths);
}
