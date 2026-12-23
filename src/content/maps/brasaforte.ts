import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Path, Prop } from './types';

/** Forja gigante presa por correntes na boca de um vulcão. Usada pelo jogo e por tools/art/brasa.mjs. */
export const BRASAFORTE = {
  name: 'Brasaforte',
  width: 1100,
  height: 960,
  spawn: { x: 550, y: 838 } as Point,
  exitY: 880,
  /** A porta da forja velha, onde o cão espera. */
  oldForge: { x: 176, y: 520 } as Point,
  /** O muro que não aguenta tanta alegria. */
  wall: { x: 292, y: 566 } as Point,
  /** O elevador que desce até a cratera. */
  lift: { x: 550, y: 300 } as Point,
  camp: { x: 236, y: 596 } as Point,
  lodge: { x: 786, y: 474 } as Point,
  /** O sino vazio do Téo. */
  teo: { x: 952, y: 582 } as Point,
};

export const BRASA_ROOMS: readonly Ellipse[] = [
  { x: 550, y: 540, rx: 300, ry: 178 },
  { x: 550, y: 306, rx: 196, ry: 76 },
  { x: 196, y: 566, rx: 138, ry: 92 },
  { x: 920, y: 560, rx: 136, ry: 104 },
  { x: 550, y: 838, rx: 96, ry: 58 },
];

export const BRASA_PATHS: readonly Path[] = [
  {
    width: 96,
    points: [
      [550, 320],
      [550, 460],
    ],
  },
  {
    width: 74,
    points: [
      [250, 572],
      [380, 556],
    ],
  },
  {
    width: 74,
    points: [
      [720, 556],
      [850, 562],
    ],
  },
  {
    width: 82,
    points: [
      [550, 680],
      [550, 830],
    ],
  },
];

export const BELLS: readonly Point[] = [
  { x: 852, y: 522 },
  { x: 900, y: 506 },
  { x: 950, y: 508 },
  { x: 996, y: 526 },
  { x: 848, y: 592 },
  { x: 900, y: 610 },
  { x: 1004, y: 594 },
];

export const BRASA_PROPS: readonly Prop[] = [
  { kind: 'great-forge', x: 550, y: 282 },
  { kind: 'old-forge', x: 176, y: 508 },
  { kind: 'iron-house', x: 330, y: 462 },
  { kind: 'iron-house', x: 786, y: 462 },
  { kind: 'iron-house', x: 398, y: 676 },
  { kind: 'smith-stall', x: 706, y: 650 },
  { kind: 'fire-bowl', x: 432, y: 420 },
  { kind: 'fire-bowl', x: 668, y: 420 },
  { kind: 'fire-bowl', x: 492, y: 706 },
  { kind: 'fire-bowl', x: 608, y: 706 },
  { kind: 'gear', x: 470, y: 352 },
  { kind: 'gear', x: 636, y: 352 },
  ...BELLS.map((spot) => ({ kind: 'bell', ...spot })),
  { kind: 'bell-empty', ...BRASAFORTE.teo },
];

/** A cratera do Rei Escória: placas de pedra boiando na lava. */
export const CRATER = {
  name: 'Cratera',
  width: 860,
  height: 720,
  spawn: { x: 430, y: 556 } as Point,
  startY: 500,
  king: { x: 430, y: 250 } as Point,
  slab: { rx: 84, ry: 55 },
};

export const SLABS: readonly Point[] = [
  { x: 292, y: 250 },
  { x: 430, y: 236 },
  { x: 568, y: 250 },
  { x: 222, y: 336 },
  { x: 361, y: 326 },
  { x: 499, y: 326 },
  { x: 638, y: 336 },
  { x: 222, y: 428 },
  { x: 361, y: 420 },
  { x: 499, y: 420 },
  { x: 638, y: 428 },
  { x: 292, y: 512 },
  { x: 430, y: 524 },
  { x: 568, y: 512 },
];
