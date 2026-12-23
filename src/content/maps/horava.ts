import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** A cidade-relógio, em cima de engrenagens que nunca param. Usada pelo jogo e por tools/art/clock.mjs. */
export const HORAVA = {
  name: 'Horavã',
  width: 1120,
  height: 1000,
  spawn: { x: 560, y: 846 } as Point,
  tower: { x: 560, y: 262 } as Point,
  /** O mostrador da torre, para os ponteiros. */
  dial: { x: 560, y: 92 } as Point,
  shop: { x: 190, y: 520 } as Point,
  bench: { x: 470, y: 600 } as Point,
  /** Onde as caixas fecham a escada, no terceiro dia. */
  crates: { x: 560, y: 440 } as Point,
  naya: { x: 596, y: 838 } as Point,
};

export const CLOCK_ROOMS: readonly Ellipse[] = [
  { x: 560, y: 580, rx: 250, ry: 150 },
  { x: 560, y: 306, rx: 186, ry: 86 },
  { x: 190, y: 572, rx: 142, ry: 98 },
  { x: 930, y: 572, rx: 142, ry: 98 },
  { x: 560, y: 852, rx: 104, ry: 60 },
];
export const STAIRS: Path = {
  width: 70,
  points: [
    [560, 370],
    [560, 470],
  ],
};
export const CLOCK_PATHS: readonly Path[] = [
  STAIRS,
  {
    width: 60,
    points: [
      [930, 510],
      [872, 348],
      [700, 310],
    ],
  },
  {
    width: 60,
    points: [
      [300, 580],
      [350, 582],
    ],
  },
  {
    width: 60,
    points: [
      [770, 582],
      [820, 580],
    ],
  },
  {
    width: 66,
    points: [
      [560, 700],
      [560, 826],
    ],
  },
];

export const CLOCK_PROPS: readonly Prop[] = [
  { kind: 'tower', ...HORAVA.tower },
  { kind: 'clock-shop', ...HORAVA.shop },
  { kind: 'gear-house', x: 866, y: 540 },
  { kind: 'gear-house', x: 992, y: 552 },
  { kind: 'gear-house', x: 696, y: 520 },
  { kind: 'bench', ...HORAVA.bench },
  { kind: 'gear-lamp', x: 420, y: 520 },
  { kind: 'gear-lamp', x: 668, y: 676 },
  { kind: 'gear-lamp', x: 452, y: 676 },
  { kind: 'gear-lamp', x: 428, y: 330 },
  { kind: 'gear-lamp', x: 692, y: 336 },
  { kind: 'gear-lamp', x: 1010, y: 640 },
  { kind: 'sundial', x: 560, y: 590 },
  { kind: 'cart', x: 900, y: 626 },
  { kind: 'stand-clock', x: 98, y: 572 },
  { kind: 'stand-clock', x: 282, y: 560 },
];

/** Onde a Mímica cai a máscara: a praça, vazia. */
export const MASK_HALL = {
  name: 'Praça parada',
  width: 760,
  height: 580,
  spawn: { x: 380, y: 400 } as Point,
  floor: { x: 380, y: 330, rx: 296, ry: 176 } as Ellipse,
};
/** A luta contra a Meia-Noite, em cima do próprio mostrador. */
export const DIAL = {
  name: 'Mostrador',
  width: 760,
  height: 600,
  spawn: { x: 380, y: 446 } as Point,
  floor: { x: 380, y: 340, rx: 300, ry: 190 } as Ellipse,
  giant: { x: 380, y: 328 } as Point,
};
export const COGS: readonly Point[] = [
  { x: 132, y: 300 },
  { x: 628, y: 300 },
  { x: 204, y: 448 },
  { x: 556, y: 448 },
];
export const ATTIC = { name: 'Alto da torre', width: 480, height: 470 };
