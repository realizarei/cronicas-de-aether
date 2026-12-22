import { OASIS, OASIS_PROPS, TREASURES } from '@/content/maps/oasis';
import { type LakeFolk, oasisNpcs } from '@/content/npcs/oasis';
import { type Ellipse, keepInside, keepOutside, type Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  ship: { rx: 118, ry: 26, up: 16 },
  'sand-boat': { rx: 58, ry: 13, up: 8 },
  rowboat: { rx: 38, ry: 13, up: 11 },
  pole: { rx: 8, ry: 5, up: 3 },
  net: { rx: 34, ry: 7, up: 4 },
  barrels: { rx: 25, ry: 10, up: 7 },
  'salt-pile': { rx: 34, ry: 10, up: 6 },
  whale: { rx: 72, ry: 14, up: 10 },
};
const HOUSE = { rx: 66, ry: 20, up: 13 };

const things: Ellipse[] = [
  ...OASIS_PROPS.map(({ kind, x, y }) => {
    const { rx, ry, up } = FEET[kind] ?? HOUSE;
    return { x, y: y - up, rx, ry };
  }),
  ...TREASURES.filter(({ id }) => id !== 'leme').map(({ home }) => ({
    x: home.x,
    y: home.y - 3,
    rx: 16,
    ry: 7,
  })),
];
const ground = inset(OASIS.shore, 10);

/** Mantém quem anda no sal, em volta dos barcos e das pessoas. */
export function resolveOasisCollision(
  point: Point,
  people: readonly Point[] = oasisNpcs as readonly LakeFolk[],
): Point {
  let position = keepInside(point, ground);
  for (const thing of things) position = keepOutside(position, thing);
  for (const { x, y } of people) position = keepOutside(position, { x, y: y - 2, rx: 14, ry: 8 });
  return keepInside(position, ground);
}
