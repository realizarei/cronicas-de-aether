import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** O reino de gelo. Usado pelo jogo e por tools/art/ice.mjs. */
export const CRISTALYS = {
  name: 'Cristalys',
  width: 1140,
  height: 1000,
  spawn: { x: 570, y: 872 } as Point,
  /** O portão que a Jarl tranca, e quem ficou na frente dele. */
  gate: { x: 570, y: 566 } as Point,
  statue: { x: 570, y: 690 } as Point,
  hatch: { x: 900, y: 344 } as Point,
  lake: { x: 236, y: 340 } as Point,
  camp: { x: 570, y: 382 } as Point,
};

export const ICE_ROOMS: readonly Ellipse[] = [
  { x: 570, y: 740, rx: 262, ry: 132 },
  { x: 570, y: 356, rx: 250, ry: 144 },
  { x: 900, y: 356, rx: 126, ry: 92 },
  { x: 236, y: 356, rx: 140, ry: 100 },
  { x: 570, y: 872, rx: 104, ry: 56 },
];
/** Do lado de dentro do portão. */
export const GATE_PATH: Path = {
  width: 84,
  points: [
    [570, 480],
    [570, 632],
  ],
};
export const ICE_PATHS: readonly Path[] = [
  GATE_PATH,
  {
    width: 62,
    points: [
      [780, 360],
      [820, 360],
    ],
  },
  {
    width: 62,
    points: [
      [330, 360],
      [360, 360],
    ],
  },
];

export const ICE_PROPS: readonly Prop[] = [
  { kind: 'jarl-hall', x: 570, y: 272 },
  { kind: 'ice-house', x: 414, y: 316 },
  { kind: 'ice-house', x: 726, y: 316 },
  { kind: 'ice-house', x: 448, y: 454 },
  { kind: 'statue', ...CRISTALYS.statue },
  { kind: 'blue-fire', x: 498, y: 606 },
  { kind: 'blue-fire', x: 642, y: 606 },
  { kind: 'blue-fire', x: 660, y: 446 },
  { kind: 'blue-fire', x: 832, y: 316 },
  { kind: 'blue-fire', x: 300, y: 300 },
  { kind: 'crystal', x: 372, y: 700 },
  { kind: 'crystal', x: 768, y: 706 },
  { kind: 'crystal', x: 966, y: 394 },
  { kind: 'crystal', x: 152, y: 396 },
  { kind: 'snow-pine', x: 398, y: 806 },
  { kind: 'snow-pine', x: 744, y: 808 },
  { kind: 'snow-pine', x: 340, y: 760 },
  { kind: 'snow-pine', x: 806, y: 764 },
];

/** Debaixo do gelo: a prisão de quem a Mímica copiava. */
export const PRISON = {
  name: 'Debaixo do gelo',
  width: 820,
  height: 800,
  spawn: { x: 410, y: 690 } as Point,
  floor: { x: 410, y: 470, rx: 286, ry: 188 } as Ellipse,
  /** A porta que Téo segura, e o que há depois dela. */
  door: { x: 410, y: 316 } as Point,
  cell: { x: 410, y: 176, rx: 176, ry: 76 } as Ellipse,
  naya: { x: 410, y: 160 } as Point,
};
export const PRISON_PATHS: readonly Path[] = [
  {
    width: 86,
    points: [
      [410, 640],
      [410, 716],
    ],
  },
];
export const DOOR_PATH: Path = {
  width: 70,
  points: [
    [410, 236],
    [410, 320],
  ],
};

/** O lago congelado. O chão inteiro é um espelho. */
export const MIRROR = {
  name: 'Lago-espelho',
  width: 780,
  height: 600,
  spawn: { x: 390, y: 446 } as Point,
  floor: { x: 390, y: 330, rx: 312, ry: 196 } as Ellipse,
};
