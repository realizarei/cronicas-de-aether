import { spreadOnArc } from '@/core/movement/arc';
import type { Ellipse, Point } from '@/core/movement/ellipse';

// As medidas do chão e do altar da deusa têm par em tools/art/sanctuary.mjs.
export const WORLD = { width: 640, height: 560 };
export const WALKABLE: Ellipse = { x: 320, y: 300, rx: 256, ry: 139 };

export const GODDESS: Point = { x: 320, y: 190 };
export const SOUL_START: Point = { x: 320, y: 252 };
/** Centro da estrela no chão, onde o jogador ganha forma. */
export const STAR: Point = { x: 320, y: 304 };

export const COLUMNS: readonly (Point & { broken: boolean })[] = [
  { x: 192, y: 188, broken: false },
  { x: 448, y: 188, broken: false },
  { x: 124, y: 224, broken: false },
  { x: 516, y: 224, broken: true },
  { x: 82, y: 276, broken: true },
  { x: 558, y: 276, broken: false },
];

export const BRAZIERS: readonly Point[] = [
  { x: 236, y: 212 },
  { x: 404, y: 212 },
  { x: 130, y: 398 },
  { x: 510, y: 398 },
];

/** Altares em volta da estrela, deixando livre o lado da deusa. */
export const altarSpots = (count: number): Point[] =>
  spreadOnArc({ x: 320, y: 318, rx: 196, ry: 98 }, -38, 218, count);

export const OBSTACLES: readonly Ellipse[] = [
  // Vai até a beirada, para ninguém passar por trás da deusa.
  { x: 320, y: 178, rx: 74, ry: 42 },
  ...COLUMNS.map(({ x, y }) => ({ x, y: y - 3, rx: 17, ry: 8 })),
  ...BRAZIERS.map(({ x, y }) => ({ x, y: y - 4, rx: 14, ry: 7 })),
];
