import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A cidade sem sombra. O chão é pintado por tools/art/lumen.mjs. */
export const WHITE_CITY = {
  name: 'Lúmen',
  width: 760,
  height: 540,
  floor: { left: 24, right: 736, top: 176, bottom: 512 } as Rect,
  spawn: { x: 128, y: 452 } as Point,
  fountain: { x: 380, y: 356 } as Point,
  /** A única porta que não se abre, e a janelinha de trás. */
  door: { x: 604, y: 216 } as Point,
  window: { x: 690, y: 236 } as Point,
  houses: [
    { x: 96, y: 222 },
    { x: 246, y: 206 },
    { x: 604, y: 214 },
    { x: 120, y: 356 },
    { x: 660, y: 470 },
  ] as readonly Point[],
  statues: [
    { x: 332, y: 214 },
    { x: 452, y: 214 },
  ] as readonly Point[],
  flowers: [
    { x: 270, y: 300 },
    { x: 490, y: 300 },
    { x: 270, y: 430 },
    { x: 490, y: 430 },
    { x: 560, y: 330 },
    { x: 200, y: 500 },
  ] as readonly Point[],
  people: [
    { x: 236, y: 398 },
    { x: 440, y: 262 },
    { x: 548, y: 246 },
    { x: 330, y: 470 },
    { x: 520, y: 396 },
  ] as readonly Point[],
};

/** O corredor de camas. `kind` diz o que há em cada uma. */
export const BEDS_BELOW = {
  name: 'O andar de baixo',
  width: 1640,
  height: 300,
  floor: { left: 28, right: 1608, top: 172, bottom: 268 } as Rect,
  spawn: { x: 64, y: 224 } as Point,
  beds: [
    { x: 150, kind: 'empty', lines: 0 },
    { x: 246, kind: 'empty', lines: 1 },
    { x: 342, kind: 'sleeper' },
    { x: 438, kind: 'empty', lines: 2 },
    { x: 534, kind: 'sleeper' },
    { x: 630, kind: 'sleeper' },
    { x: 726, kind: 'empty', lines: 3 },
    { x: 840, kind: 'vesper' },
    { x: 954, kind: 'sleeper' },
    { x: 1060, kind: 'soul' },
    { x: 1240, kind: 'first' },
  ] as readonly {
    x: number;
    kind: 'empty' | 'sleeper' | 'vesper' | 'soul' | 'first';
    lines?: number;
  }[],
  bedY: 178,
  goddess: { x: 1480, y: 206 } as Point,
};

export const SERAPH_HALL = {
  name: 'O salão sem sombra',
  width: 580,
  height: 440,
  floor: { left: 34, right: 546, top: 124, bottom: 412 } as Rect,
  spawn: { x: 290, y: 346 } as Point,
  boss: { x: 290, y: 236 } as Point,
};
