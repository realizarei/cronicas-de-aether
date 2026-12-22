import {
  FORGE,
  FORGE_AISLE,
  FORGE_PROPS,
  LEVER,
  MINE_PROPS,
  MINE_ROOMS,
  MINE_TUNNELS,
} from '@/content/maps/mine';
import type { Prop } from '@/content/maps/types';
import { mineDorna } from '@/content/npcs/mine';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const FEET: Record<string, { rx: number; ry: number }> = {
  lift: { rx: 44, ry: 12 },
  lamp: { rx: 8, ry: 5 },
  crates: { rx: 28, ry: 11 },
  tools: { rx: 20, ry: 8 },
  gears: { rx: 25, ry: 9 },
  'crystal-big': { rx: 21, ry: 9 },
  'crystal-small': { rx: 11, ry: 6 },
  heart: { rx: 116, ry: 16 },
};
const feetOf = (props: readonly Prop[]): Ellipse[] =>
  props.flatMap(({ kind, x, y }) => {
    const feet = FEET[kind];
    return feet ? [{ x, y: y - 3, ...feet }] : [];
  });

const rooms = MINE_ROOMS.map((room) => inset(room, 11));
const tunnels = bridgesAlong(MINE_TUNNELS, 9);
const things: Ellipse[] = [
  ...feetOf(MINE_PROPS),
  { x: LEVER.x, y: LEVER.y - 3, rx: 18, ry: 8 },
  { x: mineDorna.x, y: mineDorna.y - 2, rx: 14, ry: 8 },
];

const settle = (
  point: Point,
  obstacles: readonly Ellipse[],
  areas: Ellipse[],
  ways: typeof tunnels,
) => {
  let position = keepOnWalkways(point, areas, ways);
  for (const obstacle of obstacles) position = keepOutside(position, obstacle);
  return keepOnWalkways(position, areas, ways);
};

/** Mantém quem anda dentro da mina e longe da beira do abismo. `cart` é onde o carrinho está. */
export const resolveMineCollision = (point: Point, cart?: Point): Point =>
  settle(
    point,
    cart ? [...things, { x: cart.x, y: cart.y - 6, rx: 25, ry: 11 }] : things,
    rooms,
    tunnels,
  );

const arena = [inset(FORGE.arena, 11)];
const aisle = bridgesAlong([FORGE_AISLE], 9);
const chamberThings = feetOf(FORGE_PROPS);

export const resolveForgeCollision = (point: Point): Point =>
  settle(point, chamberThings, arena, aisle);

/** Durante a luta, ninguém sai do salão. */
export const keepInArena = (point: Point): Point => settle(point, chamberThings, arena, []);
