import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A praça do carnaval. O chão é pintado por tools/art/ossalia.mjs. */
export const CARNIVAL = {
  name: 'Ossália',
  width: 800,
  height: 640,
  floor: { left: 24, right: 776, top: 146, bottom: 612 } as Rect,
  spawn: { x: 130, y: 560 } as Point,
  fountain: { x: 400, y: 336 } as Point,
  /** O coreto de onde Otto não sai. */
  bandstand: { x: 190, y: 290 } as Point,
  drummer: { x: 190, y: 312 } as Point,
  book: { x: 400, y: 192 } as Point,
  /** O portão por onde só se chega. */
  gate: { x: 400, y: 612 } as Point,
  table: { x: 210, y: 440 } as Point,
  stall: { x: 604, y: 236 } as Point,
  /** O banco da Jarl, onde a festa não chega. */
  bench: { x: 706, y: 442 } as Point,
  houses: [
    { x: 74, y: 196, kind: 'house-rose' },
    { x: 292, y: 172, kind: 'house-teal' },
    { x: 508, y: 172, kind: 'house-rose' },
    { x: 722, y: 200, kind: 'house-teal' },
  ] as readonly (Point & { kind: string })[],
  candles: [
    { x: 340, y: 204 },
    { x: 462, y: 204 },
    { x: 120, y: 368 },
    { x: 276, y: 330 },
    { x: 528, y: 336 },
    { x: 330, y: 560 },
    { x: 470, y: 560 },
    { x: 560, y: 520 },
    { x: 210, y: 540 },
  ] as readonly Point[],
  marigolds: [
    { x: 338, y: 392 },
    { x: 470, y: 292 },
    { x: 64, y: 440 },
    { x: 636, y: 300 },
    { x: 250, y: 596 },
    { x: 560, y: 600 },
    { x: 690, y: 566 },
    { x: 46, y: 300 },
  ] as readonly Point[],
};

/** O portão dos vivos: uma roda de pedra que a foice corta em fatias. */
export const REAPER_RING = {
  name: 'Portão dos Vivos',
  width: 560,
  height: 440,
  center: { x: 280, y: 246 } as Point,
  /** Meia largura e meia altura do chão. */
  rx: 212,
  ry: 150,
  slices: 8,
  spawn: { x: 280, y: 318 } as Point,
  boss: { x: 280, y: 216 } as Point,
};
