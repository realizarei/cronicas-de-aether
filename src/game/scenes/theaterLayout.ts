import {
  AUDIENCE,
  THEATER,
  THEATER_AISLE,
  THEATER_PROPS,
  THEATER_ROOMS,
} from '@/content/maps/theater';
import { keepInside, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect, type Rect } from '@/core/movement/rect';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';
import { STAGE } from '../theater/show';

const rooms = THEATER_ROOMS.map((room) => inset(room, 10));
const aisle = bridgesAlong([THEATER_AISLE], 9);

/** Um bloco de cadeiras de cada lado do corredor. */
const blocks: Rect[] = [-1, 1].map((side) => {
  const seats = AUDIENCE.filter(({ x }) => Math.sign(x - THEATER.stage.x) === side);
  const xs = seats.map(({ x }) => x);
  const ys = seats.map(({ y }) => y);
  return {
    left: Math.min(...xs) - 20,
    right: Math.max(...xs) + 20,
    top: Math.min(...ys) - 14,
    bottom: Math.max(...ys) + 6,
  };
});

export const keepOnStage = (point: Point): Point => keepInside(point, STAGE);

/** Mantém o jogador no palco, no corredor e fora das cadeiras. */
export function resolveTheaterCollision(point: Point): Point {
  let position = keepOnWalkways(point, rooms, aisle);
  for (const block of blocks) position = keepOutsideRect(position, block);
  for (const { x, y } of THEATER_PROPS)
    position = keepOutside(position, { x, y: y - 3, rx: 18, ry: 8 });
  return keepOnWalkways(position, rooms, aisle);
}
