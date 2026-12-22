import type { Ellipse, Point } from '../../core/movement/ellipse';
import { plantTrees } from './plantTrees.ts';
import type { Path, Prop } from './types';

/** Planta da Vila de Aurora, usada pelo jogo e por tools/art/village.mjs, que pinta o chão. */
export const AURORA = {
  name: 'Vila de Aurora',
  width: 960,
  height: 800,
  /** Até onde dá para andar. Fora daqui é mata fechada. */
  bounds: { left: 78, top: 150, right: 882, bottom: 738 },
  spawn: { x: 480, y: 492 },
  /** Chegada de quem volta da floresta. */
  gateSpawn: { x: 480, y: 672 },
  /** Passar daqui, com o portão aberto, leva à floresta. */
  gateY: 726,
  plaza: { x: 480, y: 420, rx: 118, ry: 74 } as Ellipse,
  pond: { x: 822, y: 512, rx: 58, ry: 34 } as Ellipse,
};

export const PATHS: readonly Path[] = [
  {
    width: 34,
    points: [
      [480, 240],
      [482, 300],
      [480, 420],
    ],
  },
  {
    width: 40,
    points: [
      [480, 420],
      [474, 560],
      [484, 660],
      [480, 800],
    ],
  },
  {
    width: 30,
    points: [
      [230, 344],
      [270, 384],
      [370, 410],
      [480, 420],
    ],
  },
  {
    width: 30,
    points: [
      [736, 336],
      [700, 384],
      [600, 410],
      [480, 420],
    ],
  },
  {
    width: 24,
    points: [
      [196, 574],
      [250, 590],
      [360, 570],
      [476, 590],
    ],
  },
  {
    width: 24,
    points: [
      [716, 694],
      [660, 668],
      [570, 650],
      [482, 656],
    ],
  },
  {
    width: 24,
    points: [
      [480, 540],
      [570, 552],
      [650, 548],
    ],
  },
];

export const BUILDINGS: readonly Prop[] = [
  { kind: 'house-maelis', x: 480, y: 238 },
  { kind: 'house-forge', x: 226, y: 338 },
  { kind: 'house-dojo', x: 736, y: 328 },
  { kind: 'house-orange', x: 196, y: 568 },
  { kind: 'house-teal', x: 716, y: 688 },
  { kind: 'stall', x: 660, y: 528 },
];

export const PROPS: readonly Prop[] = [
  { kind: 'fountain', x: 480, y: 446 },
  { kind: 'anvil', x: 306, y: 350 },
  { kind: 'barrel', x: 158, y: 344 },
  { kind: 'barrel', x: 172, y: 350 },
  { kind: 'dummy', x: 818, y: 352 },
  { kind: 'dummy', x: 852, y: 374 },
  { kind: 'well', x: 318, y: 530 },
  { kind: 'crate', x: 708, y: 536 },
  { kind: 'crate', x: 722, y: 526 },
  { kind: 'barrel', x: 262, y: 576 },
  { kind: 'lamp', x: 372, y: 372 },
  { kind: 'lamp', x: 588, y: 372 },
  { kind: 'lamp', x: 376, y: 486 },
  { kind: 'lamp', x: 584, y: 486 },
  { kind: 'lamp', x: 440, y: 640 },
  { kind: 'lamp', x: 522, y: 706 },
  { kind: 'gate', x: 480, y: 748 },
  { kind: 'fence', x: 428, y: 748 },
  { kind: 'fence', x: 396, y: 748 },
  { kind: 'fence', x: 532, y: 748 },
  { kind: 'fence', x: 564, y: 748 },
  { kind: 'bush', x: 404, y: 236 },
  { kind: 'bush', x: 556, y: 236 },
  { kind: 'bush', x: 128, y: 566 },
  { kind: 'bush', x: 784, y: 690 },
  { kind: 'bush', x: 760, y: 470 },
  { kind: 'bush', x: 636, y: 700 },
  { kind: 'tree-blossom', x: 610, y: 262 },
  { kind: 'tree-blossom', x: 352, y: 268 },
  { kind: 'tree-blossom', x: 330, y: 700 },
  { kind: 'tree-round', x: 120, y: 450 },
  { kind: 'tree-round', x: 600, y: 612 },
  { kind: 'tree-round', x: 250, y: 690 },
  { kind: 'tree-round', x: 868, y: 610 },
  { kind: 'tree-pine', x: 110, y: 660 },
  { kind: 'tree-pine', x: 848, y: 264 },
  { kind: 'tree-pine', x: 118, y: 262 },
];

/** Mata em volta da vila: fileiras desencontradas nos quatro lados, com a saída ao sul livre. */
export const FOREST = plantTrees({
  width: AURORA.width,
  height: AURORA.height,
  seed: 7,
  isClear: isVillageGround,
  pick: (roll) => (roll < 0.42 ? 'tree-pine' : roll < 0.93 ? 'tree-round' : 'tree-blossom'),
});

function isVillageGround({ x, y }: Point): boolean {
  const { left, right, top, bottom } = AURORA.bounds;
  const inside = x > left - 12 && x < right + 12 && y > top - 4 && y < bottom + 22;
  const onRoad = Math.abs(x - 480) < (y < bottom + 60 ? 124 : 42) && y > bottom;
  return inside || onRoad;
}
