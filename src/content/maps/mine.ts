import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { MineEnemyId } from '../mineEnemies';
import type { Path, Prop } from './types';

/** Mina debaixo de Âmbarra. Usada pelo jogo e por tools/art/mine.mjs. */
export const MINE = {
  name: 'Mina do Coração',
  width: 960,
  height: 1260,
  spawn: { x: 480, y: 206 } as Point,
  /** Elevador que sobe para a cidade. */
  lift: { x: 480, y: 144 } as Point,
  /** Ao voltar do fundo. */
  returnSpawn: { x: 300, y: 1160 } as Point,
  /** Descer além daqui leva ao Coração. */
  exitY: 1216,
  /** O abismo que só o carrinho atravessa. */
  pit: { top: 580, bottom: 846 },
};

export const MINE_ROOMS: readonly Ellipse[] = [
  { x: 480, y: 188, rx: 150, ry: 78 },
  { x: 450, y: 420, rx: 196, ry: 92 },
  { x: 770, y: 512, rx: 116, ry: 70 },
  { x: 184, y: 700, rx: 124, ry: 78 },
  { x: 560, y: 934, rx: 214, ry: 100 },
  { x: 300, y: 1096, rx: 140, ry: 74 },
];

export const MINE_TUNNELS: readonly Path[] = [
  {
    width: 58,
    points: [
      [478, 240],
      [464, 350],
    ],
  },
  {
    width: 54,
    points: [
      [610, 448],
      [700, 490],
    ],
  },
  {
    width: 58,
    points: [
      [440, 986],
      [350, 1060],
    ],
  },
  {
    width: 60,
    points: [
      [300, 1140],
      [300, 1280],
    ],
  },
];

export type StopId = 'mirante' | 'ilha' | 'fundo';

/** Paradas do carrinho e onde se fica ao descer dele. */
export const STOPS: Record<StopId, { cart: Point; off: Point }> = {
  mirante: { cart: { x: 728, y: 556 }, off: { x: 742, y: 526 } },
  ilha: { cart: { x: 268, y: 704 }, off: { x: 232, y: 704 } },
  fundo: { cart: { x: 560, y: 866 }, off: { x: 560, y: 900 } },
};

/** Os dois trilhos saem juntos do mirante. A alavanca da ilha escolhe qual deles vale. */
export const TRACKS: Record<'ilha' | 'fundo', readonly Point[]> = {
  ilha: [
    STOPS.mirante.cart,
    { x: 712, y: 634 },
    { x: 640, y: 690 },
    { x: 520, y: 706 },
    { x: 390, y: 690 },
    STOPS.ilha.cart,
  ],
  fundo: [
    STOPS.mirante.cart,
    { x: 712, y: 634 },
    { x: 640, y: 690 },
    { x: 576, y: 760 },
    STOPS.fundo.cart,
  ],
};

export const LEVER: Point = { x: 142, y: 690 };
/** Onde os trilhos se separam. */
export const SWITCH: Point = { x: 640, y: 690 };

/** Buraco que cospe fogo quando o coração bate. Cada um vale numa batida sim, outra não. */
export interface Vent extends Point {
  turn: 0 | 1;
}

export const MINE_VENTS: readonly Vent[] = [
  { x: 470, y: 296, turn: 0 },
  { x: 380, y: 400, turn: 0 },
  { x: 440, y: 452, turn: 1 },
  { x: 524, y: 398, turn: 0 },
  { x: 584, y: 446, turn: 1 },
  { x: 656, y: 470, turn: 0 },
  { x: 186, y: 742, turn: 1 },
  { x: 460, y: 916, turn: 0 },
  { x: 520, y: 970, turn: 1 },
  { x: 610, y: 922, turn: 0 },
  { x: 682, y: 962, turn: 1 },
  { x: 420, y: 1002, turn: 0 },
  { x: 382, y: 1034, turn: 1 },
  { x: 250, y: 1090, turn: 0 },
  { x: 352, y: 1112, turn: 1 },
];

export const MINE_ENEMIES: readonly (Point & { enemy: MineEnemyId })[] = [
  { enemy: 'marreta', x: 350, y: 436 },
  { enemy: 'marreta', x: 548, y: 418 },
  { enemy: 'lampiao', x: 430, y: 410 },
  { enemy: 'lampiao', x: 812, y: 498 },
  { enemy: 'marreta', x: 200, y: 662 },
  { enemy: 'lampiao', x: 116, y: 726 },
  { enemy: 'marreta', x: 412, y: 962 },
  { enemy: 'marreta', x: 704, y: 950 },
  { enemy: 'lampiao', x: 650, y: 1000 },
  { enemy: 'lampiao', x: 470, y: 1010 },
  { enemy: 'marreta', x: 470, y: 474 },
  { enemy: 'marreta', x: 240, y: 1108 },
  { enemy: 'lampiao', x: 356, y: 1086 },
];

export const MINE_PROPS: readonly Prop[] = [
  { kind: 'lift', ...MINE.lift },
  { kind: 'lamp', x: 384, y: 176 },
  { kind: 'lamp', x: 578, y: 176 },
  { kind: 'crates', x: 570, y: 226 },
  { kind: 'tools', x: 396, y: 226 },
  { kind: 'crystal-big', x: 306, y: 388 },
  { kind: 'crystal-small', x: 332, y: 476 },
  { kind: 'lamp', x: 400, y: 354 },
  { kind: 'gears', x: 580, y: 374 },
  { kind: 'crystal-small', x: 476, y: 500 },
  { kind: 'lamp', x: 688, y: 460 },
  { kind: 'crates', x: 836, y: 480 },
  { kind: 'tools', x: 858, y: 540 },
  { kind: 'crystal-big', x: 92, y: 696 },
  { kind: 'gears', x: 232, y: 656 },
  { kind: 'crystal-small', x: 118, y: 746 },
  { kind: 'lamp', x: 156, y: 644 },
  { kind: 'crystal-big', x: 724, y: 900 },
  { kind: 'crystal-big', x: 388, y: 890 },
  { kind: 'crystal-small', x: 740, y: 976 },
  { kind: 'gears', x: 632, y: 1010 },
  { kind: 'lamp', x: 628, y: 862 },
  { kind: 'lamp', x: 194, y: 1066 },
  { kind: 'crystal-big', x: 410, y: 1106 },
  { kind: 'crystal-small', x: 210, y: 1138 },
  { kind: 'crystal-small', x: 366, y: 1146 },
];

/** O fundo da mina, onde alguma coisa bate. */
export const FORGE = {
  name: 'O Coração',
  width: 780,
  height: 640,
  spawn: { x: 390, y: 582 } as Point,
  exitY: 612,
  /** Subir além daqui começa a luta. */
  startY: 452,
  arena: { x: 390, y: 336, rx: 236, ry: 130 } as Ellipse,
  heart: { x: 390, y: 232 } as Point,
};
export const FORGE_AISLE: Path = {
  width: 72,
  points: [
    [390, 440],
    [390, 660],
  ],
};
export const FORGE_PROPS: readonly Prop[] = [
  { kind: 'heart', ...FORGE.heart },
  { kind: 'crystal-big', x: 196, y: 282 },
  { kind: 'crystal-big', x: 584, y: 282 },
  { kind: 'crystal-small', x: 176, y: 390 },
  { kind: 'crystal-small', x: 606, y: 392 },
  { kind: 'lamp', x: 340, y: 478 },
  { kind: 'lamp', x: 440, y: 478 },
];
export const FORGE_VENTS: readonly Vent[] = [
  { x: 250, y: 320, turn: 0 },
  { x: 320, y: 392, turn: 1 },
  { x: 390, y: 310, turn: 0 },
  { x: 390, y: 424, turn: 0 },
  { x: 460, y: 392, turn: 1 },
  { x: 530, y: 320, turn: 0 },
  { x: 320, y: 286, turn: 1 },
  { x: 460, y: 286, turn: 1 },
];
