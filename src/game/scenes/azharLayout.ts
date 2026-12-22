import { AZHAR, AZHAR_PATHS, AZHAR_PROPS, AZHAR_ROOMS, SPLINTERS } from '@/content/maps/azhar';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect } from '@/core/movement/rect';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  outcrop: { rx: 28, ry: 11, up: 7 },
  pool: { rx: 54, ry: 20, up: 24 },
  palm: { rx: 9, ry: 5, up: 3 },
  ruin: { rx: 27, ry: 9, up: 6 },
};
const things: Ellipse[] = AZHAR_PROPS.flatMap(({ kind, x, y }) => {
  const feet = FEET[kind];
  return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
});
const rooms = AZHAR_ROOMS.map((room) => inset(room, 12));
const paths = bridgesAlong(AZHAR_PATHS, 12);
const EDGE = 10;

/** Farpas que ainda faltam tirar. */
export const remaining = (done: readonly string[]) =>
  SPLINTERS.filter(({ id }) => !done.includes(id));

function around(point: Point, done: readonly string[]): Point {
  let position = point;
  for (const thing of things) position = keepOutside(position, thing);
  for (const { x, y } of SPLINTERS)
    position = keepOutside(position, { x, y: y - 7, rx: 32, ry: 12 });
  for (const { gate } of remaining(done))
    if (gate)
      position = keepOutsideRect(position, {
        left: gate.x - 90,
        right: gate.x + 90,
        top: gate.y - 26,
        bottom: gate.y + 10,
      });
  return position;
}

/** Mantém o jogador em cima do gigante. */
export const resolveAzharCollision = (point: Point, done: readonly string[]): Point =>
  keepOnWalkways(around(keepOnWalkways(point, rooms, paths), done), rooms, paths);

/** Levado pelo vento, só as pedras seguram. */
export const driftOnAzhar = (point: Point, done: readonly string[]): Point => around(point, done);

export function isOffAzhar(point: Point): boolean {
  const { x, y } = keepOnWalkways(point, rooms, paths);
  return Math.hypot(x - point.x, y - point.y) > EDGE || point.x < 0 || point.x > AZHAR.width;
}
