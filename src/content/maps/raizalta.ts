import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** Capital de Raizalta: troncos cortados, pontes e cogumelos. Usada pelo jogo e por tools/art/raizalta.mjs. */
export const RAIZALTA = {
  name: 'Raizalta',
  width: 1000,
  height: 1060,
  spawn: { x: 500, y: 908 } as Point,
  shrine: { x: 196, y: 414 } as Point,
  mother: { x: 500, y: 250 } as Point,
  /** Poço de seiva da praça, por onde se desce às raízes. */
  well: { x: 500, y: 576 } as Point,
  /** Porta da árvore-mãe, atrás do trono. */
  door: { x: 548, y: 290 } as Point,
  /** Poste do cipó que desce até Cantiga, no mirante. */
  vinePost: { x: 894, y: 430 } as Point,
  vineSpawn: { x: 866, y: 432 } as Point,
  /** Semente de vento que leva a Âmbarra, na chegada. */
  seed: { x: 566, y: 948 } as Point,
  /** Onde se sai ao subir das raízes. */
  wellSpawn: { x: 500, y: 604 } as Point,
};

const PLATFORMS = {
  arrival: { x: 500, y: 930, rx: 108, ry: 58 },
  market: { x: 232, y: 742, rx: 140, ry: 76 },
  homes: { x: 770, y: 748, rx: 142, ry: 76 },
  plaza: { x: 500, y: 560, rx: 168, ry: 92 },
  temple: { x: 196, y: 432, rx: 126, ry: 68 },
  lookout: { x: 806, y: 428, rx: 122, ry: 66 },
  throne: { x: 500, y: 296, rx: 162, ry: 78 },
} as const satisfies Record<string, Ellipse>;

type PlatformId = keyof typeof PLATFORMS;

export const RAIZALTA_PLATFORMS: readonly Ellipse[] = Object.values(PLATFORMS);

export const RAIZALTA_BRIDGES: readonly Path[] = [
  {
    width: 30,
    points: [
      [322, 706],
      [398, 618],
    ],
  },
  {
    width: 30,
    points: [
      [680, 710],
      [602, 618],
    ],
  },
  {
    width: 36,
    points: [
      [500, 490],
      [500, 350],
    ],
  },
];

/** Cogumelo que arremessa quem pisa nele. */
export interface Pad extends Point {
  landing: Point;
}

/** Onde cada cogumelo fica e para qual ele arremessa. Todos funcionam na ida e na volta. */
const JUMPS: readonly [PlatformId, Point, PlatformId, Point][] = [
  ['arrival', { x: 430, y: 922 }, 'market', { x: 264, y: 796 }],
  ['arrival', { x: 570, y: 922 }, 'homes', { x: 736, y: 802 }],
  ['market', { x: 126, y: 738 }, 'temple', { x: 132, y: 470 }],
  ['homes', { x: 880, y: 744 }, 'lookout', { x: 868, y: 466 }],
  ['temple', { x: 290, y: 424 }, 'throne', { x: 374, y: 316 }],
  ['lookout', { x: 710, y: 420 }, 'throne', { x: 626, y: 316 }],
];

const LANDING = 36;

/** Cai um pouco para dentro da plataforma, para não pisar no cogumelo de volta. */
function landingOf(platform: PlatformId, { x, y }: Point): Point {
  const center = PLATFORMS[platform];
  const distance = Math.hypot(center.x - x, center.y - y);
  return {
    x: Math.round(x + ((center.x - x) / distance) * LANDING),
    y: Math.round(y + ((center.y - y) / distance) * LANDING),
  };
}

export const RAIZALTA_PADS: readonly Pad[] = JUMPS.flatMap(([from, a, to, b]) => [
  { ...a, landing: landingOf(to, b) },
  { ...b, landing: landingOf(from, a) },
]);

/** Desce de volta para a clareira do Rei Gosma. */
export const RAIZALTA_WAY_DOWN: Point = { x: 500, y: 968 };

/** Varais de lanternas entre os troncos. */
export const RAIZALTA_GARLANDS: readonly (readonly [Point, Point])[] = [
  [
    { x: 372, y: 530 },
    { x: 628, y: 530 },
  ],
  [
    { x: 400, y: 622 },
    { x: 354, y: 716 },
  ],
  [
    { x: 600, y: 622 },
    { x: 652, y: 720 },
  ],
  [
    { x: 152, y: 790 },
    { x: 354, y: 716 },
  ],
  [
    { x: 652, y: 720 },
    { x: 850, y: 798 },
  ],
  [
    { x: 420, y: 282 },
    { x: 580, y: 282 },
  ],
];

export const RAIZALTA_PROPS: readonly Prop[] = [
  { kind: 'mother', ...RAIZALTA.mother },
  { kind: 'throne', x: 500, y: 278 },
  { kind: 'shrine', ...RAIZALTA.shrine },
  { kind: 'sap', ...RAIZALTA.well },
  { kind: 'house-red', x: 214, y: 716 },
  { kind: 'stall', x: 318, y: 792 },
  { kind: 'house-gold', x: 752, y: 716 },
  { kind: 'house-violet', x: 838, y: 716 },
  { kind: 'house-bark', x: 806, y: 410 },
  { kind: 'lantern', x: 420, y: 894 },
  { kind: 'lantern', x: 580, y: 894 },
  { kind: 'lantern', x: 152, y: 790 },
  { kind: 'lantern', x: 354, y: 716 },
  { kind: 'lantern', x: 652, y: 720 },
  { kind: 'lantern', x: 850, y: 798 },
  { kind: 'lantern', x: 372, y: 530 },
  { kind: 'lantern', x: 628, y: 530 },
  { kind: 'lantern', x: 400, y: 622 },
  { kind: 'lantern', x: 600, y: 622 },
  { kind: 'lantern', x: 120, y: 406 },
  { kind: 'lantern', x: 420, y: 282 },
  { kind: 'lantern', x: 580, y: 282 },
  { kind: 'lantern', x: 734, y: 456 },
  { kind: 'banner', x: 446, y: 262 },
  { kind: 'banner', x: 556, y: 262 },
  { kind: 'banner', x: 438, y: 500 },
  { kind: 'baskets', x: 282, y: 806 },
  { kind: 'baskets', x: 150, y: 762 },
  { kind: 'baskets', x: 826, y: 772 },
  { kind: 'baskets', x: 858, y: 412 },
  { kind: 'fern', x: 340, y: 760 },
  { kind: 'fern', x: 854, y: 452 },
  { kind: 'fern', x: 630, y: 590 },
  { kind: 'fern', x: 366, y: 570 },
  { kind: 'fern', x: 560, y: 958 },
  { kind: 'fern', x: 188, y: 808 },
  { kind: 'fern', x: 684, y: 784 },
  { kind: 'fern', x: 256, y: 468 },
  { kind: 'fern', x: 456, y: 508 },
  { kind: 'mushroom-small', x: 448, y: 958 },
  { kind: 'mushroom-small', x: 156, y: 716 },
  { kind: 'mushroom-small', x: 754, y: 474 },
  { kind: 'mushroom-small', x: 578, y: 508 },
];
