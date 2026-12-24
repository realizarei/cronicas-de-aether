import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A vila que ficou inteira, sem ninguém. O chão é pintado por tools/art/oca.mjs. */
export const HOLLOW = {
  name: 'Oca',
  width: 760,
  height: 540,
  floor: { left: 24, right: 736, top: 164, bottom: 512 } as Rect,
  spawn: { x: 116, y: 452 } as Point,
  square: { x: 566, y: 340 } as Point,
  wall: { x: 566, y: 222 } as Point,
  kite: { x: 396, y: 196 } as Point,
  houses: [
    { x: 92, y: 224 },
    { x: 236, y: 210 },
    { x: 700, y: 236 },
    { x: 250, y: 500 },
    { x: 690, y: 506 },
  ] as readonly Point[],
  tables: [
    { x: 196, y: 318 },
    { x: 438, y: 470 },
  ] as readonly Point[],
  trees: [
    { x: 38, y: 330 },
    { x: 372, y: 230 },
    { x: 440, y: 226 },
    { x: 556, y: 512 },
  ] as readonly Point[],
};

export const REST_SQUARE = {
  name: 'A praça de Oca',
  width: 560,
  height: 440,
  floor: { left: 34, right: 526, top: 126, bottom: 412 } as Rect,
  spawn: { x: 280, y: 384 } as Point,
  boss: { x: 280, y: 236 } as Point,
};
