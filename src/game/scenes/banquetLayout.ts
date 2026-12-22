import { BANQUET, BANQUET_PROPS } from '@/content/maps/banquet';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  cake: { rx: 52, ry: 15, up: 10 },
  candles: { rx: 19, ry: 8, up: 6 },
  pudding: { rx: 36, ry: 11, up: 8 },
  fruit: { rx: 34, ry: 11, up: 8 },
  roast: { rx: 56, ry: 16, up: 12 },
};
const things: Ellipse[] = BANQUET_PROPS.flatMap(({ kind, x, y }) => {
  const feet = FEET[kind];
  return feet ? [{ x, y: y - feet.up, rx: feet.rx, ry: feet.ry }] : [];
});

/** Mantém o jogador em cima da mesa, em volta da comida. */
export function resolveBanquetCollision(point: Point): Point {
  let position = keepInsideRect(point, BANQUET.floor);
  for (const thing of things) position = keepOutside(position, thing);
  return keepInsideRect(position, BANQUET.floor);
}
