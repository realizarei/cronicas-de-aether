import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';
import type { Prop } from './types';

/** A mesa sem fim de Gula. O chão é a própria mesa. Usada pelo jogo e por tools/art/banquet.mjs. */
export const BANQUET = {
  name: 'Mesa Sem Fim',
  width: 960,
  height: 504,
  spawn: { x: 480, y: 392 } as Point,
  /** Tampo da mesa. A parte de cima é onde Gula se debruça. */
  table: { left: 0, right: 960, top: 236, bottom: 424 } as Rect,
  /** Até onde dá para andar. */
  floor: { left: 96, right: 864, top: 262, bottom: 406 } as Rect,
  /** Subir além daqui começa o jantar. */
  startY: 356,
  /** Onde Gula fica, atrás da mesa, e o quanto passeia. */
  host: { x: 480, y: 252, reach: 210 },
  /** Fileiras por onde rolam as rosquinhas. */
  lanes: [292, 340, 388],
  treats: [
    { x: 236, y: 344 },
    { x: 724, y: 344 },
  ] as readonly Point[],
};

/** Quem está sentado do lado de cá da mesa, de costas. */
export const GUESTS: readonly (Point & { kind: string; talk?: 'vendedora' | 'pai' | 'crianca' })[] =
  [
    { kind: 'guest-a', x: 150, y: 504, talk: 'vendedora' },
    { kind: 'guest-b', x: 246, y: 504 },
    { kind: 'guest-c', x: 336, y: 504, talk: 'pai' },
    { kind: 'guest-b', x: 620, y: 504 },
    { kind: 'guest-kid', x: 706, y: 504, talk: 'crianca' },
    { kind: 'guest-a', x: 800, y: 504 },
  ];

export const BANQUET_PROPS: readonly Prop[] = [
  { kind: 'cake', x: 74, y: 344 },
  { kind: 'cake', x: 888, y: 344 },
  { kind: 'candles', x: 176, y: 284 },
  { kind: 'candles', x: 784, y: 284 },
  { kind: 'pudding', x: 204, y: 398 },
  { kind: 'fruit', x: 812, y: 398 },
  { kind: 'roast', x: 44, y: 420 },
  { kind: 'roast', x: 918, y: 420 },
];
