import type { Ellipse, Point } from '../../core/movement/ellipse';

/** O pé da árvore-mãe, onde a cidade vira a luta. Usado pelo jogo e por tools/art/heartwood.mjs. */
export const HEARTWOOD = {
  name: 'Coração de Raizalta',
  width: 760,
  height: 600,
  spawn: { x: 380, y: 466 } as Point,
  /** Meio do rosto dela, na altura dos olhos. */
  face: { x: 380, y: 268 } as Point,
  /** Onde o tronco dela encosta no chão. */
  foot: { x: 380, y: 404 } as Point,
};

/** Os três troncos da luta, da esquerda para a direita. */
export const TRUNKS: readonly Ellipse[] = [
  { x: 130, y: 436, rx: 106, ry: 58 },
  { x: 380, y: 448, rx: 118, ry: 62 },
  { x: 630, y: 436, rx: 106, ry: 58 },
];

/** Cogumelos que ligam os troncos vizinhos, pelo número do tronco. */
export const TRUNK_PADS: readonly (Point & { from: number; to: number; landing: Point })[] = [
  { from: 0, to: 1, x: 204, y: 440, landing: { x: 326, y: 456 } },
  { from: 1, to: 0, x: 292, y: 456, landing: { x: 166, y: 444 } },
  { from: 1, to: 2, x: 468, y: 456, landing: { x: 594, y: 444 } },
  { from: 2, to: 1, x: 556, y: 440, landing: { x: 434, y: 456 } },
];

/** Onde brotam as flores da sede, uma por tronco. */
export const THIRST_SPOTS: readonly Point[] = [
  { x: 112, y: 412 },
  { x: 380, y: 422 },
  { x: 648, y: 412 },
];

/** Troncos pequenos que sobem com o povo, na hora da canção. */
export const CHOIR_TRUNKS: readonly Ellipse[] = [
  { x: 254, y: 512, rx: 62, ry: 26 },
  { x: 506, y: 512, rx: 62, ry: 26 },
];

/** Quem canta, e em que lugar. */
export const CHOIR: readonly (Point & { id: string })[] = [
  { id: 'olma', x: 220, y: 514 },
  { id: 'ysolde', x: 254, y: 518 },
  { id: 'tico', x: 287, y: 513 },
  { id: 'lume', x: 473, y: 513 },
  { id: 'nere', x: 506, y: 518 },
  { id: 'joca', x: 539, y: 514 },
];
