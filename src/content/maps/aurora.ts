import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import { plantTrees } from './plantTrees.ts';
import type { Path, Prop } from './types';

/** Planta da Vila de Aurora, usada pelo jogo e por tools/art/village.mjs, que pinta o chão. */
export const AURORA = {
  name: 'Vila de Aurora',
  width: 1200,
  height: 1060,
  /** Até onde dá para andar. Fora daqui é mata fechada. */
  bounds: { left: 104, top: 196, right: 1096, bottom: 988 } as Rect,
  spawn: { x: 600, y: 668 } as Point,
  /** Chegada de quem volta da floresta. */
  gateSpawn: { x: 600, y: 908 } as Point,
  /** O portão, no ponto em que ele toca o chão. */
  gate: { x: 600, y: 996 } as Point,
  /** Passar daqui, com o portão aberto, leva à floresta. */
  gateY: 976,
  plaza: { x: 600, y: 574, rx: 168, ry: 102 } as Ellipse,
  pond: { x: 206, y: 856, rx: 84, ry: 44 } as Ellipse,
  /** O riacho nasce na cachoeira e desce até o lago. */
  creek: {
    width: 32,
    points: [
      [176, 372],
      [170, 450],
      [136, 560],
      [142, 680],
      [178, 770],
      [200, 850],
    ] as [number, number][],
  },
  waterfall: { x: 176, top: 326, bottom: 388 },
  /** O penhasco que separa a casa da Anciã do resto da vila. */
  ledge: { top: 322, bottom: 384 },
  stairs: { left: 562, right: 638 },
};

export const PATHS: readonly Path[] = [
  {
    width: 40,
    points: [
      [600, 296],
      [600, 340],
    ],
  },
  {
    width: 44,
    points: [
      [600, 380],
      [600, 574],
    ],
  },
  {
    width: 48,
    points: [
      [600, 574],
      [592, 740],
      [604, 860],
      [600, 1060],
    ],
  },
  {
    width: 36,
    points: [
      [316, 520],
      [360, 552],
      [450, 566],
      [600, 574],
    ],
  },
  {
    width: 36,
    points: [
      [912, 508],
      [870, 548],
      [760, 566],
      [600, 574],
    ],
  },
  {
    width: 30,
    points: [
      [330, 776],
      [400, 790],
      [500, 762],
      [594, 770],
    ],
  },
  {
    width: 30,
    points: [
      [926, 902],
      [840, 876],
      [730, 842],
      [602, 846],
    ],
  },
  {
    width: 30,
    points: [
      [600, 690],
      [720, 716],
      [810, 712],
    ],
  },
];

export const BUILDINGS: readonly Prop[] = [
  { kind: 'house-maelis', x: 600, y: 294 },
  { kind: 'house-forge', x: 300, y: 508 },
  { kind: 'house-dojo', x: 912, y: 500 },
  { kind: 'house-orange', x: 364, y: 766 },
  { kind: 'house-teal', x: 890, y: 894 },
  { kind: 'stall', x: 822, y: 690 },
];

export const PROPS: readonly Prop[] = [
  { kind: 'fountain', x: 600, y: 604 },
  { kind: 'anvil', x: 404, y: 524 },
  { kind: 'barrel', x: 208, y: 512 },
  { kind: 'barrel', x: 230, y: 522 },
  { kind: 'woodpile', x: 226, y: 440 },
  { kind: 'dummy', x: 1022, y: 540 },
  { kind: 'dummy', x: 1064, y: 574 },
  { kind: 'well', x: 498, y: 738 },
  { kind: 'crate', x: 894, y: 700 },
  { kind: 'crate', x: 914, y: 686 },
  { kind: 'barrel', x: 742, y: 694 },
  { kind: 'lamp', x: 446, y: 488 },
  { kind: 'lamp', x: 754, y: 488 },
  { kind: 'lamp', x: 446, y: 664 },
  { kind: 'lamp', x: 754, y: 664 },
  { kind: 'lamp', x: 548, y: 836 },
  { kind: 'lamp', x: 654, y: 940 },
  { kind: 'lamp', x: 534, y: 392 },
  { kind: 'lamp', x: 666, y: 392 },
  { kind: 'gate', ...AURORA.gate },
  { kind: 'fence', x: 510, y: 996 },
  { kind: 'fence', x: 460, y: 996 },
  { kind: 'fence', x: 690, y: 996 },
  { kind: 'fence', x: 740, y: 996 },
  { kind: 'bench', x: 500, y: 470 },
  { kind: 'bench', x: 700, y: 470 },
  { kind: 'flower-bed', x: 492, y: 310 },
  { kind: 'flower-bed', x: 708, y: 310 },
  { kind: 'flower-pot', x: 554, y: 300 },
  { kind: 'flower-pot', x: 646, y: 300 },
  { kind: 'flower-bed', x: 700, y: 772 },
  { kind: 'flower-pot', x: 958, y: 900 },
  { kind: 'flower-pot', x: 300, y: 772 },
  { kind: 'signpost', x: 540, y: 912 },
  { kind: 'veggies', x: 384, y: 900 },
  { kind: 'fence', x: 336, y: 928 },
  { kind: 'fence', x: 386, y: 928 },
  { kind: 'fence', x: 436, y: 928 },
  { kind: 'laundry', x: 1018, y: 800 },
  { kind: 'hay-cart', x: 1034, y: 690 },
  { kind: 'beehive', x: 860, y: 300 },
  { kind: 'beehive', x: 902, y: 312 },
  { kind: 'rock', x: 226, y: 400 },
  { kind: 'rock', x: 306, y: 872 },
  { kind: 'rock', x: 1060, y: 440 },
  { kind: 'reeds', x: 118, y: 862 },
  { kind: 'reeds', x: 290, y: 896 },
  { kind: 'reeds', x: 200, y: 640 },
  { kind: 'bush', x: 486, y: 268 },
  { kind: 'bush', x: 716, y: 268 },
  { kind: 'bush-berry', x: 820, y: 404 },
  { kind: 'bush', x: 390, y: 408 },
  { kind: 'bush-berry', x: 992, y: 906 },
  { kind: 'bush', x: 780, y: 906 },
  { kind: 'bush-berry', x: 272, y: 692 },
  { kind: 'bush', x: 936, y: 590 },
  { kind: 'tree-blossom', x: 420, y: 306 },
  { kind: 'tree-blossom', x: 784, y: 300 },
  { kind: 'tree-blossom', x: 330, y: 268 },
  { kind: 'tree-tall', x: 960, y: 268 },
  { kind: 'tree-round', x: 256, y: 618 },
  { kind: 'tree-blossom', x: 480, y: 872 },
  { kind: 'tree-tall', x: 736, y: 868 },
  { kind: 'tree-round', x: 1062, y: 912 },
  { kind: 'tree-blossom', x: 940, y: 782 },
  { kind: 'tree-pine', x: 1072, y: 268 },
  { kind: 'tree-pine', x: 220, y: 282 },
];

/** Mesas da festa e o palco da Duda. */
export const PARTY: readonly Prop[] = [
  { kind: 'feast-table', x: 494, y: 556 },
  { kind: 'feast-table', x: 706, y: 556 },
  { kind: 'stage', x: 716, y: 432 },
];

/** Varais de lanternas da festa, de poste a poste. */
export const GARLANDS: readonly (readonly [Point, Point])[] = [
  [
    { x: 446, y: 488 },
    { x: 600, y: 440 },
  ],
  [
    { x: 600, y: 440 },
    { x: 754, y: 488 },
  ],
  [
    { x: 446, y: 664 },
    { x: 446, y: 488 },
  ],
  [
    { x: 754, y: 488 },
    { x: 754, y: 664 },
  ],
  [
    { x: 534, y: 392 },
    { x: 446, y: 488 },
  ],
  [
    { x: 666, y: 392 },
    { x: 754, y: 488 },
  ],
  [
    { x: 446, y: 664 },
    { x: 548, y: 836 },
  ],
];

/** Janelas e portas acesas, medidas a partir do pé de cada casa. */
export const WINDOWS: Record<string, readonly (readonly [number, number])[]> = {
  'house-maelis': [
    [-53, -34],
    [53, -34],
    [0, -84],
  ],
  'house-forge': [[54, -30]],
  'house-dojo': [
    [0, -24],
    [-38, -30],
    [38, -30],
  ],
  'house-orange': [
    [26, -32],
    [-8, -34],
  ],
  'house-teal': [
    [-30, -32],
    [8, -34],
  ],
  stall: [[0, -46]],
};

/** Bichos da vila: onde vivem e até onde passeiam. */
export const CRITTERS = {
  chickens: { x: 946, y: 648, reach: 42, count: 3 },
  cat: { x: 700, y: 482 } as Point,
  butterflies: [
    { x: 492, y: 300 },
    { x: 704, y: 756 },
    { x: 384, y: 872 },
  ] as readonly Point[],
};

/** Mata em volta da vila: fileiras desencontradas nos quatro lados, com a saída ao sul livre. */
export const FOREST = plantTrees({
  width: AURORA.width,
  height: AURORA.height + 40,
  seed: 7,
  gap: { x: 62, y: 46 },
  isClear: isVillageGround,
  pick: (roll) =>
    roll < 0.36
      ? 'tree-pine'
      : roll < 0.72
        ? 'tree-round'
        : roll < 0.92
          ? 'tree-tall'
          : 'tree-blossom',
});

function isVillageGround({ x, y }: Point): boolean {
  const { left, right, top, bottom } = AURORA.bounds;
  const inside = x > left - 18 && x < right + 18 && y > top - 4 && y < bottom + 34;
  const onRoad = Math.abs(x - AURORA.gate.x) < (y < bottom + 60 ? 176 : 70) && y > bottom;
  return inside || onRoad;
}
