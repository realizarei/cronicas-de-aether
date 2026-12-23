import type { Ellipse, Point } from '../../core/movement/ellipse';
import type { Prop } from './types';

/** O lugar da lenha: um tronco caído, longe das lanternas. Usado pelo jogo e por tools/art/raizalta.mjs. */
export const WOODLOT = {
  name: 'Lugar da Lenha',
  width: 640,
  height: 560,
  spawn: { x: 320, y: 402 } as Point,
  /** Descer além daqui volta para a festa. */
  exitY: 424,
  floor: { x: 320, y: 300, rx: 246, ry: 138 } as Ellipse,
  /** Onde o guia está quando o jogador ficou na festa. */
  guide: { x: 320, y: 232 } as Point,
  /** De onde ele vem, sem fazer som. */
  shadow: { x: 320, y: 214 } as Point,
};

export const WOOD_SPOTS: readonly Point[] = [
  { x: 214, y: 318 },
  { x: 424, y: 300 },
  { x: 322, y: 252 },
];

export const WOODLOT_PROPS: readonly Prop[] = [
  { kind: 'dead-tree', x: 116, y: 268 },
  { kind: 'dead-tree-b', x: 526, y: 262 },
  { kind: 'dead-tree', x: 470, y: 206 },
  { kind: 'dead-tree-b', x: 188, y: 204 },
  { kind: 'stump', x: 152, y: 356 },
  { kind: 'stump', x: 498, y: 348 },
  { kind: 'log', x: 236, y: 388 },
  { kind: 'fern', x: 402, y: 396 },
  { kind: 'fern', x: 120, y: 316 },
  { kind: 'mushroom-small', x: 544, y: 316 },
  { kind: 'mushroom-small', x: 268, y: 206 },
];
