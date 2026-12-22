import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import type { Path, Prop } from './types';

/** O corpo de Azhar em pé, da palma da mão até a testa. Usado pelo jogo e por tools/art/azhar.mjs. */
export const AZHAR = {
  name: 'Azhar',
  width: 680,
  height: 2140,
  spawn: { x: 330, y: 1990 } as Point,
  /** Peito, com a cicatriz de onde saiu o pedaço da Estrela. */
  chest: { x: 400, y: 1480, rx: 290, ry: 560 } as Ellipse,
  scar: { x: 452, y: 1560 } as Point,
  face: { x: 340, y: 640, rx: 310, ry: 350 } as Ellipse,
  eyes: [
    { x: 172, y: 700 },
    { x: 508, y: 700 },
  ] as readonly Point[],
  mouth: { x: 340, y: 872 } as Point,
  /** Poça na dobra do cotovelo. */
  pool: { x: 214, y: 1424 } as Point,
};

export const AZHAR_ROOMS: readonly Ellipse[] = [
  { x: 330, y: 1920, rx: 216, ry: 118 },
  { x: 214, y: 1436, rx: 140, ry: 84 },
  { x: 446, y: 1040, rx: 176, ry: 106 },
  { x: 340, y: 470, rx: 236, ry: 124 },
];

export const AZHAR_PATHS: readonly Path[] = [
  {
    width: 112,
    points: [
      [318, 1840],
      [272, 1680],
      [224, 1500],
    ],
  },
  {
    width: 152,
    points: [
      [262, 1390],
      [330, 1250],
      [410, 1120],
    ],
  },
  {
    width: 104,
    points: [
      [410, 970],
      [350, 860],
      [340, 700],
      [340, 560],
    ],
  },
];

/** Lascas da Estrela que ficaram cravadas. Enquanto cada uma dói, ninguém passa dali. */
export interface Splinter extends Point {
  id: 'mao' | 'ombro' | 'testa';
  health: number;
  /** De onde se recomeça depois de tirar as anteriores. */
  start: Point;
  /** Cortina de areia que fecha o caminho de cima. */
  gate?: Point;
}

export const SPLINTERS: readonly Splinter[] = [
  {
    id: 'mao',
    x: 352,
    y: 1900,
    health: 1500,
    start: { x: 330, y: 1990 },
    gate: { x: 300, y: 1800 },
  },
  {
    id: 'ombro',
    x: 470,
    y: 1030,
    health: 1700,
    start: { x: 214, y: 1476 },
    gate: { x: 390, y: 938 },
  },
  { id: 'testa', x: 340, y: 450, health: 2300, start: { x: 420, y: 1096 } },
];

/** Trechos em que rolam pedras, de cima para baixo. */
export const ROCK_SLIDES: readonly { zone: Rect; line: readonly Point[] }[] = [
  {
    zone: { left: 0, right: 680, top: 1520, bottom: 1800 },
    line: [
      { x: 214, y: 1470 },
      { x: 224, y: 1500 },
      { x: 272, y: 1680 },
      { x: 318, y: 1850 },
    ],
  },
  {
    zone: { left: 0, right: 680, top: 590, bottom: 940 },
    line: [
      { x: 340, y: 540 },
      { x: 340, y: 700 },
      { x: 350, y: 860 },
      { x: 420, y: 990 },
    ],
  },
];

/** No braço de cima venta forte, e só estas pedras seguram. */
export const WINDY = { top: 1140, bottom: 1372 };
export const WIND_ROCKS: readonly Point[] = [
  { x: 292, y: 1326 },
  { x: 352, y: 1220 },
];

export const AZHAR_PROPS: readonly Prop[] = [
  ...WIND_ROCKS.map((spot) => ({ kind: 'outcrop', ...spot })),
  { kind: 'pool', x: AZHAR.pool.x, y: AZHAR.pool.y + 14 },
  { kind: 'palm', x: 126, y: 1420 },
  { kind: 'palm', x: 300, y: 1408 },
  { kind: 'palm', x: 566, y: 990 },
  { kind: 'ruin', x: 336, y: 1010 },
  { kind: 'palm', x: 168, y: 430 },
  { kind: 'palm', x: 520, y: 436 },
  { kind: 'ruin', x: 226, y: 384 },
  { kind: 'ruin', x: 458, y: 380 },
];
