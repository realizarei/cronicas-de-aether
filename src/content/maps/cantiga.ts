import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** Vila de Cantiga: ilhas e vitórias-régias num lago ao pôr do sol. Usada pelo jogo e por tools/art/cantiga.mjs. */
export const CANTIGA = {
  name: 'Vila de Cantiga',
  width: 900,
  height: 860,
  spawn: { x: 162, y: 176 } as Point,
  /** Cipó que sobe de volta a Raizalta. */
  post: { x: 116, y: 158 } as Point,
  /** A flor grande, no meio da vila. */
  lotus: { x: 430, y: 398 } as Point,
  /** Onde o jogador canta. */
  singer: { x: 430, y: 426 } as Point,
  /** Pedaço de lago em que a árvore-mãe aparece refletida. */
  mirror: { x: 470, y: 62 } as Point,
};

export const CANTIGA_ISLANDS: readonly Ellipse[] = [
  { x: 150, y: 160, rx: 104, ry: 62 },
  { x: 430, y: 420, rx: 174, ry: 104 },
  { x: 742, y: 270, rx: 116, ry: 70 },
  { x: 170, y: 700, rx: 116, ry: 68 },
  { x: 722, y: 656, rx: 136, ry: 82 },
];

/** Caminhos de vitórias-régias. */
export const CANTIGA_PATHS: readonly Path[] = [
  {
    width: 38,
    points: [
      [204, 194],
      [262, 262],
      [334, 346],
    ],
  },
  {
    width: 38,
    points: [
      [560, 368],
      [624, 334],
      [680, 296],
    ],
  },
  {
    width: 38,
    points: [
      [556, 482],
      [610, 540],
      [664, 606],
    ],
  },
];

/** Uma folha gigante que leva o jogador de uma margem à outra. */
export interface Ferry {
  /** Onde ela para, e o ponto de terra firme mais perto. */
  ends: readonly [FerryEnd, FerryEnd];
}
export interface FerryEnd extends Point {
  shore: Point;
}

export const CANTIGA_FERRIES: readonly Ferry[] = [
  {
    ends: [
      { x: 300, y: 506, shore: { x: 334, y: 470 } },
      { x: 232, y: 626, shore: { x: 208, y: 660 } },
    ],
  },
  {
    ends: [
      { x: 306, y: 716, shore: { x: 262, y: 710 } },
      { x: 566, y: 672, shore: { x: 612, y: 666 } },
    ],
  },
];

/** Flores que cantam no jardim da Mestra Nerê, na ordem das cores delas. */
export const BELLS: readonly Point[] = [
  { x: 652, y: 640 },
  { x: 690, y: 700 },
  { x: 756, y: 702 },
  { x: 796, y: 644 },
];
/** As melodias, pelo número da flor. Cada uma é um pouco maior. */
export const MELODIES: readonly (readonly number[])[] = [
  [0, 1, 2],
  [3, 1, 0, 2],
  [0, 2, 1, 3, 0],
];

/** Vaga-lumes que fugiram das lanternas do Lume. */
export const FIREFLIES: readonly Point[] = [
  { x: 206, y: 146 },
  { x: 320, y: 420 },
  { x: 520, y: 470 },
  { x: 140, y: 736 },
  { x: 640, y: 602 },
];

export const CANTIGA_PROPS: readonly Prop[] = [
  { kind: 'vine-post', ...CANTIGA.post },
  { kind: 'house-coral', x: 362, y: 366 },
  { kind: 'house-sky', x: 502, y: 366 },
  { kind: 'house-cream', x: 742, y: 252 },
  { kind: 'house-sky', x: 132, y: 676 },
  { kind: 'house-coral', x: 722, y: 626 },
  { kind: 'paper-lantern', x: 214, y: 158 },
  { kind: 'paper-lantern', x: 288, y: 422 },
  { kind: 'paper-lantern', x: 574, y: 424 },
  { kind: 'paper-lantern', x: 366, y: 496 },
  { kind: 'paper-lantern', x: 494, y: 498 },
  { kind: 'paper-lantern', x: 666, y: 262 },
  { kind: 'paper-lantern', x: 820, y: 264 },
  { kind: 'paper-lantern', x: 88, y: 712 },
  { kind: 'paper-lantern', x: 838, y: 680 },
  { kind: 'fish-rack', x: 190, y: 738 },
  { kind: 'reeds', x: 66, y: 168 },
  { kind: 'reeds', x: 182, y: 120 },
  { kind: 'reeds', x: 276, y: 384 },
  { kind: 'reeds', x: 590, y: 454 },
  { kind: 'reeds', x: 842, y: 300 },
  { kind: 'reeds', x: 70, y: 690 },
  { kind: 'reeds', x: 262, y: 684 },
  { kind: 'reeds', x: 606, y: 632 },
  { kind: 'reeds', x: 830, y: 626 },
  // Flores soltas na água.
  { kind: 'water-lily', x: 300, y: 158 },
  { kind: 'water-lily', x: 610, y: 210 },
  { kind: 'water-lily', x: 86, y: 330 },
  { kind: 'water-lily', x: 166, y: 470 },
  { kind: 'water-lily', x: 824, y: 430 },
  { kind: 'water-lily', x: 700, y: 480 },
  { kind: 'water-lily', x: 420, y: 612 },
  { kind: 'water-lily', x: 470, y: 780 },
  { kind: 'water-lily', x: 352, y: 800 },
  { kind: 'boat', x: 62, y: 566 },
  { kind: 'boat', x: 846, y: 160 },
];
