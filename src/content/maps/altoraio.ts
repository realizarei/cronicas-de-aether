import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** Ilhas presas por correntes, no alto. Usada pelo jogo e por tools/art/sky.mjs. */
export const ALTORAIO = {
  name: 'Altoraio',
  width: 1240,
  height: 1000,
  spawn: { x: 620, y: 872 } as Point,
  /** Onde o herói fica durante o julgamento, e onde fica a Naya. */
  dock: { x: 620, y: 352 } as Point,
  lawyer: { x: 668, y: 356 } as Point,
  /** A caixa do Viajante, no Ninho de Pipa. */
  box: { x: 196, y: 536 } as Point,
  /** A beira de onde se pula atrás do dragão. */
  ledge: { x: 1050, y: 640 } as Point,
  /** A ilhota sem corrente, só para quem plana. */
  islet: { x: 966, y: 300 } as Point,
};

export const SKY_ROOMS: readonly Ellipse[] = [
  { x: 620, y: 590, rx: 226, ry: 132 },
  { x: 620, y: 336, rx: 176, ry: 92 },
  { x: 214, y: 572, rx: 152, ry: 104 },
  { x: 1020, y: 590, rx: 140, ry: 100 },
  { x: 620, y: 866, rx: 108, ry: 62 },
  { x: 966, y: 300, rx: 66, ry: 42 },
];

export const SKY_PATHS: readonly Path[] = [
  {
    width: 62,
    points: [
      [620, 380],
      [620, 500],
    ],
  },
  {
    width: 58,
    points: [
      [320, 580],
      [440, 588],
    ],
  },
  {
    width: 58,
    points: [
      [800, 588],
      [920, 590],
    ],
  },
  {
    width: 62,
    points: [
      [620, 690],
      [620, 840],
    ],
  },
];

export const SKY_PROPS: readonly Prop[] = [
  { kind: 'council', x: 620, y: 300 },
  { kind: 'wind-house', x: 494, y: 540 },
  { kind: 'wind-house', x: 750, y: 540 },
  { kind: 'wind-house', x: 500, y: 676 },
  { kind: 'nest', x: 236, y: 510 },
  { kind: 'letter-box', ...ALTORAIO.box },
  { kind: 'kite-rack', x: 146, y: 620 },
  { kind: 'kite-rack', x: 290, y: 632 },
  { kind: 'vane', x: 726, y: 664 },
  { kind: 'vane', x: 960, y: 540 },
  { kind: 'mooring', x: 1090, y: 560 },
  { kind: 'mooring', x: 560, y: 842 },
  { kind: 'mooring', x: 682, y: 842 },
  { kind: 'wind-lamp', x: 566, y: 428 },
  { kind: 'wind-lamp', x: 674, y: 428 },
  { kind: 'wind-lamp', x: 560, y: 716 },
  { kind: 'wind-lamp', x: 680, y: 716 },
  { kind: 'wind-lamp', x: 1100, y: 640 },
];

/** O pedaço de céu em que se cai. As bordas são do tamanho da tela e um pouco mais. */
export const SKYFALL = {
  name: 'Queda livre',
  width: 720,
  height: 420,
  spawn: { x: 360, y: 150 } as Point,
  floor: { x: 360, y: 214, rx: 300, ry: 158 } as Ellipse,
};

/** Beira, a vila que sobrou da ilha antiga. */
export const BEIRA = {
  name: 'Beira',
  width: 760,
  height: 560,
  spawn: { x: 380, y: 372 } as Point,
  exit: { x: 380, y: 452 } as Point,
  room: { x: 380, y: 330, rx: 252, ry: 146 } as Ellipse,
};

export const BEIRA_HOUSES: readonly Point[] = [
  { x: 236, y: 290 },
  { x: 330, y: 250 },
  { x: 438, y: 250 },
  { x: 528, y: 294 },
];
