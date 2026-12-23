import { CLOCK_PATHS, CLOCK_PROPS, CLOCK_ROOMS, HORAVA, STAIRS } from '@/content/maps/horava';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  tower: { rx: 100, ry: 18, up: 12 },
  'clock-shop': { rx: 72, ry: 18, up: 12 },
  'gear-house': { rx: 46, ry: 15, up: 11 },
  bench: { rx: 32, ry: 9, up: 8 },
  'gear-lamp': { rx: 7, ry: 4, up: 3 },
  sundial: { rx: 27, ry: 9, up: 8 },
  cart: { rx: 34, ry: 9, up: 6 },
  'stand-clock': { rx: 14, ry: 6, up: 4 },
};
const things: Ellipse[] = CLOCK_PROPS.flatMap(({ kind, x, y }) => {
  const feet = FEET[kind];
  return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
});
const rooms = CLOCK_ROOMS.map((room) => inset(room, 12));
const paths = bridgesAlong(CLOCK_PATHS, 13);
const withoutStairs = bridgesAlong(
  CLOCK_PATHS.filter((path) => path !== STAIRS),
  13,
);
const CRATES: Ellipse = { ...HORAVA.crates, rx: 60, ry: 26 };

/** Anda pela cidade. Com a escada fechada, só pela ponte do leste. */
export function resolveClockCollision(
  point: Point,
  isBlocked: boolean,
  people: readonly Point[] = [],
): Point {
  const ways = isBlocked ? withoutStairs : paths;
  let position = keepOnWalkways(point, rooms, ways);
  for (const thing of things) position = keepOutside(position, thing);
  for (const { x, y } of people) position = keepOutside(position, { x, y: y - 2, rx: 13, ry: 7 });
  if (isBlocked) position = keepOutside(position, CRATES);
  return keepOnWalkways(position, rooms, ways);
}
