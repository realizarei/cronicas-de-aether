import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Prop } from './types';

/** Vila nas costas de uma tartaruga que não para de andar. Usada pelo jogo e por tools/art/caravan.mjs. */
export const CARAVAN = {
  name: 'Caravançará',
  width: 1000,
  height: 1040,
  shell: { x: 500, y: 400, rx: 392, ry: 312 } as Ellipse,
  spawn: { x: 500, y: 146 } as Point,
  ladder: { x: 500, y: 118 } as Point,
  /** Almofada de quem guia, na beira do casco. */
  seat: { x: 500, y: 664 } as Point,
  /** De onde sai o pescoço e o comprimento até o focinho. */
  neck: { x: 500, y: 684, length: 168 },
  tree: { x: 500, y: 384 } as Point,
};

/** Patas, com o tempo do passo de cada uma. */
export const LEGS: readonly (Point & { beat: number; flip: boolean })[] = [
  { x: 128, y: 300, beat: 0, flip: false },
  { x: 872, y: 300, beat: 0.5, flip: true },
  { x: 158, y: 704, beat: 0.5, flip: false },
  { x: 842, y: 704, beat: 0, flip: true },
];

export const CARAVAN_PROPS: readonly Prop[] = [
  { kind: 'tree', ...CARAVAN.tree },
  { kind: 'ladder', ...CARAVAN.ladder },
  { kind: 'tent-red', x: 268, y: 296 },
  { kind: 'tent-teal', x: 732, y: 296 },
  { kind: 'tent-gold', x: 214, y: 484 },
  { kind: 'tent-violet', x: 786, y: 484 },
  { kind: 'wagon', x: 350, y: 620 },
  { kind: 'melons', x: 664, y: 620 },
  { kind: 'fire', x: 610, y: 500 },
  { kind: 'cushions', x: 660, y: 536 },
  { kind: 'telescope', x: 376, y: 190 },
  { kind: 'banner', x: 420, y: 144 },
  { kind: 'banner', x: 580, y: 144 },
  { kind: 'banner', x: 424, y: 664 },
  { kind: 'banner', x: 576, y: 664 },
  { kind: 'pots', x: 640, y: 206 },
  { kind: 'pots', x: 312, y: 512 },
  { kind: 'hammock', x: 330, y: 384 },
];
