import {
  ROOT_COCOONS,
  ROOT_GATES,
  ROOT_PROPS,
  ROOT_ROOMS,
  ROOT_TUNNELS,
  type RootGate,
} from '@/content/maps/roots';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect } from '@/core/movement/rect';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const rooms = ROOT_ROOMS.map((room) => inset(room, 11));
const tunnels = bridgesAlong(ROOT_TUNNELS, 9);

const FEET: Record<string, { rx: number; ry: number }> = {
  'fungus-tall': { rx: 19, ry: 8 },
  'fungus-wide': { rx: 14, ry: 8 },
  'puppet-a': { rx: 14, ry: 8 },
  'puppet-b': { rx: 14, ry: 8 },
};

const obstacles: Ellipse[] = [
  ...ROOT_PROPS.flatMap(({ kind, x, y }) => {
    const feet = FEET[kind];
    return feet ? [{ x, y: y - 3, ...feet }] : [];
  }),
  ...ROOT_GATES.flatMap(({ bulbs }) => bulbs.map(({ x, y }) => ({ x, y: y - 4, rx: 19, ry: 10 }))),
  ...ROOT_COCOONS.map(({ x, y }) => ({ x, y: y - 3, rx: 16, ry: 9 })),
];

/** Uma tranca se abre quando todos os bulbos dela estouraram. */
export const isGateOpen = ({ bulbs }: RootGate, done: readonly string[]) =>
  bulbs.every(({ id }) => done.includes(id));

/** Mantém quem anda dentro das cavernas e atrás das trancas fechadas. */
export function resolveRootsCollision(point: Point, done: readonly string[]): Point {
  let position = keepOnWalkways(point, rooms, tunnels);
  for (const obstacle of obstacles) position = keepOutside(position, obstacle);
  position = keepOnWalkways(position, rooms, tunnels);
  for (const gate of ROOT_GATES)
    if (!isGateOpen(gate, done))
      position = keepOutsideRect(position, {
        left: gate.x - 70,
        right: gate.x + 70,
        top: gate.y - 26,
        bottom: gate.y + 14,
      });
  return position;
}

export function isRootsBlocked(point: Point, done: readonly string[]): boolean {
  const { x, y } = resolveRootsCollision(point, done);
  return Math.hypot(x - point.x, y - point.y) > 18;
}
