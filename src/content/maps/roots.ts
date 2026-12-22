import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { RootEnemyId } from '../rootEnemies';
import type { Path, Prop } from './types';

/** Cavernas debaixo de Raizalta. Usadas pelo jogo e por tools/art/roots.mjs. */
export const ROOTS = {
  name: 'Raízes de Raizalta',
  width: 900,
  height: 1250,
  /** Onde se cai do poço de seiva. */
  spawn: { x: 440, y: 196 } as Point,
  /** Cipó que sobe de volta à cidade. */
  wayUp: { x: 512, y: 142 } as Point,
  /** Ao voltar do teatro. */
  returnSpawn: { x: 462, y: 1150 } as Point,
  /** Descer além daqui leva ao teatro. */
  exitY: 1206,
};

export const ROOT_ROOMS: readonly Ellipse[] = [
  { x: 450, y: 180, rx: 126, ry: 72 },
  { x: 470, y: 430, rx: 156, ry: 88 },
  { x: 166, y: 372, rx: 122, ry: 78 },
  { x: 752, y: 520, rx: 126, ry: 84 },
  { x: 430, y: 736, rx: 164, ry: 92 },
  { x: 150, y: 850, rx: 124, ry: 90 },
  { x: 742, y: 838, rx: 130, ry: 84 },
  { x: 462, y: 1060, rx: 130, ry: 72 },
];

export const ROOT_TUNNELS: readonly Path[] = [
  {
    width: 56,
    points: [
      [456, 230],
      [464, 370],
    ],
  },
  {
    width: 52,
    points: [
      [350, 420],
      [260, 392],
    ],
  },
  {
    width: 52,
    points: [
      [596, 456],
      [660, 490],
    ],
  },
  {
    width: 60,
    points: [
      [462, 490],
      [440, 670],
    ],
  },
  {
    width: 52,
    points: [
      [300, 768],
      [240, 816],
    ],
  },
  {
    width: 52,
    points: [
      [560, 768],
      [640, 806],
    ],
  },
  {
    width: 60,
    points: [
      [440, 796],
      [458, 1010],
    ],
  },
  {
    width: 60,
    points: [
      [462, 1100],
      [462, 1260],
    ],
  },
];

/** Raízes que trancam a passagem até todos os bulbos delas estourarem. */
export interface RootGate extends Point {
  id: string;
  bulbs: readonly RootBulb[];
}

/** Bulbo de seiva e o caminho que a luz faz até a tranca. */
export interface RootBulb extends Point {
  id: string;
  vein: readonly Point[];
}

export const ROOT_GATES: readonly RootGate[] = [
  {
    id: 'tranca-1',
    x: 451,
    y: 604,
    bulbs: [
      {
        id: 'bulbo-1',
        x: 92,
        y: 372,
        vein: [
          { x: 92, y: 374 },
          { x: 190, y: 404 },
          { x: 300, y: 412 },
          { x: 400, y: 462 },
          { x: 440, y: 530 },
          { x: 444, y: 598 },
        ],
      },
      {
        id: 'bulbo-2',
        x: 826,
        y: 520,
        vein: [
          { x: 826, y: 522 },
          { x: 730, y: 546 },
          { x: 640, y: 486 },
          { x: 540, y: 466 },
          { x: 468, y: 530 },
          { x: 458, y: 598 },
        ],
      },
    ],
  },
  {
    id: 'tranca-2',
    x: 449,
    y: 920,
    bulbs: [
      {
        id: 'bulbo-3',
        x: 84,
        y: 872,
        vein: [
          { x: 84, y: 874 },
          { x: 176, y: 872 },
          { x: 266, y: 800 },
          { x: 380, y: 780 },
          { x: 438, y: 850 },
          { x: 442, y: 914 },
        ],
      },
      {
        id: 'bulbo-4',
        x: 814,
        y: 826,
        vein: [
          { x: 814, y: 828 },
          { x: 720, y: 862 },
          { x: 610, y: 796 },
          { x: 500, y: 780 },
          { x: 452, y: 850 },
          { x: 456, y: 914 },
        ],
      },
    ],
  },
];

/** Onde cada guarda está preso. O quinto não está nas cavernas. */
export const ROOT_COCOONS: readonly (Point & { guard: string })[] = [
  { guard: 'elva', x: 170, y: 336 },
  { guard: 'runo', x: 756, y: 478 },
  { guard: 'pico', x: 146, y: 800 },
  { guard: 'sanna', x: 746, y: 794 },
];

export const ROOT_ENEMIES: readonly (Point & { enemy: RootEnemyId })[] = [
  { enemy: 'cravo', x: 520, y: 440 },
  { enemy: 'cravo', x: 196, y: 386 },
  { enemy: 'espinheiro', x: 122, y: 420 },
  { enemy: 'espinheiro', x: 700, y: 556 },
  { enemy: 'cravo', x: 780, y: 540 },
  { enemy: 'cravo', x: 380, y: 740 },
  { enemy: 'cravo', x: 492, y: 752 },
  { enemy: 'espinheiro', x: 430, y: 700 },
  { enemy: 'espinheiro', x: 196, y: 896 },
  { enemy: 'cravo', x: 140, y: 866 },
  { enemy: 'cravo', x: 716, y: 860 },
  { enemy: 'cravo', x: 786, y: 868 },
  { enemy: 'espinheiro', x: 688, y: 826 },
  { enemy: 'espinheiro', x: 392, y: 1050 },
  { enemy: 'cravo', x: 500, y: 1074 },
];

export const ROOT_PROPS: readonly Prop[] = [
  { kind: 'vine-up', ...ROOTS.wayUp },
  { kind: 'fungus-tall', x: 356, y: 164 },
  { kind: 'fungus-small', x: 378, y: 222 },
  { kind: 'fungus-wide', x: 352, y: 392 },
  { kind: 'fungus-tall', x: 580, y: 398 },
  { kind: 'fungus-small', x: 562, y: 478 },
  { kind: 'fungus-tall', x: 86, y: 334 },
  { kind: 'fungus-small', x: 240, y: 352 },
  { kind: 'fungus-wide', x: 676, y: 478 },
  { kind: 'fungus-small', x: 806, y: 574 },
  { kind: 'fungus-tall', x: 838, y: 490 },
  { kind: 'fungus-tall', x: 316, y: 696 },
  { kind: 'fungus-wide', x: 540, y: 698 },
  { kind: 'fungus-small', x: 344, y: 788 },
  { kind: 'fungus-wide', x: 72, y: 816 },
  { kind: 'fungus-small', x: 112, y: 916 },
  { kind: 'fungus-tall', x: 216, y: 806 },
  { kind: 'fungus-tall', x: 830, y: 796 },
  { kind: 'fungus-small', x: 640, y: 852 },
  { kind: 'fungus-wide', x: 372, y: 1030 },
  { kind: 'fungus-tall', x: 554, y: 1034 },
  { kind: 'puppet-a', x: 414, y: 1100 },
  { kind: 'puppet-b', x: 512, y: 1102 },
];
