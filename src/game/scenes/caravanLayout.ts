import { CARAVAN, CARAVAN_PROPS } from '@/content/maps/caravan';
import { caravanNpcs } from '@/content/npcs/caravan';
import { type Ellipse, keepInside, keepOutside, type Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  tree: { rx: 24, ry: 11, up: 7 },
  ladder: { rx: 26, ry: 8, up: 4 },
  wagon: { rx: 62, ry: 14, up: 10 },
  melons: { rx: 40, ry: 13, up: 10 },
  fire: { rx: 21, ry: 9, up: 7 },
  cushions: { rx: 40, ry: 12, up: 12 },
  telescope: { rx: 20, ry: 8, up: 5 },
  banner: { rx: 7, ry: 5, up: 3 },
  pots: { rx: 32, ry: 9, up: 6 },
  hammock: { rx: 50, ry: 8, up: 5 },
};
const TENT = { rx: 54, ry: 19, up: 14 };

const things: Ellipse[] = [
  ...CARAVAN_PROPS.map(({ kind, x, y }) => {
    const { rx, ry, up } = FEET[kind] ?? TENT;
    return { x, y: y - up, rx, ry };
  }),
  ...caravanNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
];
const ground = inset(CARAVAN.shell, 14);

/** Mantém quem anda em cima do casco. */
export function resolveCaravanCollision(point: Point): Point {
  let position = keepInside(point, ground);
  for (const thing of things) position = keepOutside(position, thing);
  return keepInside(position, ground);
}
