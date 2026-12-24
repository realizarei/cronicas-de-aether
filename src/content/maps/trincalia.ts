import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** Os dois acampamentos e a trincheira no meio. O chão é pintado por tools/art/trincalia.mjs. */
export const TRENCH = {
  name: 'Trincália',
  width: 800,
  height: 600,
  north: { left: 24, right: 776, top: 128, bottom: 252 } as Rect,
  south: { left: 24, right: 776, top: 356, bottom: 572 } as Rect,
  /** O fundo da trincheira, por onde também se anda. */
  ditch: { left: 24, right: 790, top: 284, bottom: 328 } as Rect,
  /** As rampas de tábua. */
  ramps: [
    { left: 176, right: 224, top: 240, bottom: 366 },
    { left: 592, right: 640, top: 240, bottom: 366 },
  ] as readonly Rect[],
  spawn: { x: 104, y: 226 } as Point,
  garden: { x: 400, y: 306 } as Point,
  /** A saída para o campo aberto. */
  field: { x: 762, y: 308 } as Point,
  mound: { x: 486, y: 306 } as Point,
  statues: [
    { x: 176, y: 172 },
    { x: 406, y: 164 },
    { x: 664, y: 176 },
  ] as readonly Point[],
  dolls: [
    { x: 160, y: 496 },
    { x: 410, y: 450 },
    { x: 668, y: 520 },
  ] as readonly Point[],
  tents: [
    { x: 238, y: 164, kind: 'tent-north' },
    { x: 590, y: 160, kind: 'tent-north' },
    { x: 726, y: 236, kind: 'tent-north' },
    { x: 84, y: 444, kind: 'tent-south' },
    { x: 356, y: 546, kind: 'tent-south' },
    { x: 740, y: 446, kind: 'tent-south' },
  ] as readonly (Point & { kind: string })[],
  fires: [
    { x: 340, y: 224 },
    { x: 480, y: 500 },
  ] as readonly Point[],
};

export const NO_MANS_LAND = {
  name: 'Terra de Ninguém',
  width: 600,
  height: 440,
  floor: { left: 30, right: 570, top: 118, bottom: 414 } as Rect,
  spawn: { x: 300, y: 344 } as Point,
  lira: { x: 150, y: 240 } as Point,
  dorso: { x: 450, y: 258 } as Point,
};
