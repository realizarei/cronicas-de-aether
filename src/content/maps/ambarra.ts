import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Mirror } from '../../core/puzzle/beam';
import type { Prop } from './types';

/** Capital do segundo reino: um bazar coberto de panos. Usada pelo jogo e por tools/art/ambarra.mjs. */
export const AMBARRA = {
  name: 'Âmbarra',
  width: 1000,
  height: 1060,
  bounds: { left: 66, top: 288, right: 934, bottom: 1050 },
  spawn: { x: 500, y: 978 } as Point,
  /** Descer além daqui volta ao deserto. */
  exitY: 1034,
  plaza: { x: 500, y: 520, rx: 150, ry: 92 } as Ellipse,
  statue: { x: 500, y: 512 } as Point,
  temple: { x: 178, y: 376 } as Point,
  /** Entrada da mina, num canto da rua de cima. */
  mine: { x: 742, y: 780 } as Point,
  /** Barco de areia para o Oásis de Sal. */
  dock: { x: 322, y: 1014 } as Point,
  /** Onde se reza, no pé do templo. */
  prayer: { x: 178, y: 402 } as Point,
};

/** Faixas de sol: o feixe sai da lente e precisa chegar à porta do templo. */
export const SUN_BEAM = {
  lens: { x: 340, y: 640 } as Point,
  direction: { x: -1, y: 0 },
  /** O feixe que sobe por aqui entra no templo. */
  door: { x: 178, y: 384 } as Point,
};

/** Os espelhos do pátio, na posição em que o jogador os encontra. */
export const MIRRORS: readonly Mirror[] = [
  { x: 96, y: 640, tilt: '/' },
  { x: 96, y: 552, tilt: '\\' },
  { x: 268, y: 552, tilt: '\\' },
  { x: 268, y: 462, tilt: '/' },
  { x: 178, y: 462, tilt: '/' },
];

/** Panos estendidos sobre as ruas. Ficam transparentes quando o jogador passa por baixo. */
export interface Canopy extends Point {
  kind: 'canopy-red' | 'canopy-gold' | 'canopy-teal' | 'canopy-violet';
}

export const CANOPIES: readonly Canopy[] = [
  { kind: 'canopy-red', x: 500, y: 900 },
  { kind: 'canopy-gold', x: 500, y: 814 },
  { kind: 'canopy-teal', x: 500, y: 728 },
  { kind: 'canopy-violet', x: 712, y: 690 },
  { kind: 'canopy-red', x: 820, y: 580 },
];

export const AMBARRA_PROPS: readonly Prop[] = [
  { kind: 'palace', x: 500, y: 284 },
  { kind: 'temple', ...AMBARRA.temple },
  { kind: 'statue', ...AMBARRA.statue },
  { kind: 'lens', ...SUN_BEAM.lens },
  // Casario do norte e das bordas.
  { kind: 'house-dome', x: 330, y: 304 },
  { kind: 'house-tall', x: 700, y: 306 },
  { kind: 'house-flat', x: 800, y: 312 },
  { kind: 'house-dome', x: 896, y: 306 },
  { kind: 'house-flat', x: 902, y: 452 },
  { kind: 'house-tall', x: 900, y: 716 },
  { kind: 'house-dome', x: 822, y: 870 },
  { kind: 'house-flat', x: 700, y: 900 },
  { kind: 'house-tall', x: 906, y: 968 },
  { kind: 'house-flat', x: 104, y: 794 },
  { kind: 'house-tall', x: 206, y: 812 },
  { kind: 'house-dome', x: 300, y: 852 },
  { kind: 'house-flat', x: 118, y: 960 },
  { kind: 'house-dome', x: 228, y: 990 },
  // Bazar.
  { kind: 'stall-spice', x: 404, y: 890 },
  { kind: 'stall-lamp', x: 596, y: 890 },
  { kind: 'stall-rug', x: 404, y: 804 },
  { kind: 'stall-fruit', x: 596, y: 804 },
  { kind: 'stall-lamp', x: 404, y: 718 },
  { kind: 'stall-spice', x: 596, y: 718 },
  { kind: 'stall-fruit', x: 778, y: 552 },
  { kind: 'teapot', x: 766, y: 432 },
  { kind: 'cistern', x: 662, y: 606 },
  { kind: 'jars', x: 352, y: 700 },
  { kind: 'jars', x: 648, y: 760 },
  { kind: 'jars', x: 846, y: 450 },
  { kind: 'jars', x: 380, y: 318 },
  { kind: 'brazier', x: 424, y: 326 },
  { kind: 'brazier', x: 576, y: 326 },
  { kind: 'palm', x: 366, y: 452 },
  { kind: 'palm', x: 640, y: 446 },
  { kind: 'palm', x: 372, y: 600 },
  { kind: 'palm', x: 812, y: 706 },
  { kind: 'palm', x: 392, y: 996 },
  { kind: 'palm', x: 608, y: 996 },
];

/** Casas que Azhar derruba quando o jogador demora, na ordem em que caem. */
export const FALLEN_HOUSES: readonly Point[] = [
  { x: 330, y: 304 },
  { x: 902, y: 452 },
  { x: 104, y: 794 },
  { x: 700, y: 900 },
  { x: 800, y: 312 },
  { x: 906, y: 968 },
];
