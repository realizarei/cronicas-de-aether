import { AURORA, BUILDINGS, FOREST, PROPS } from '@/content/maps/aurora';
import { auroraNpcs } from '@/content/npcs/aurora';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect, keepOutsideRect, type Rect } from '@/core/movement/rect';

/** Tamanho da base que bloqueia a passagem: meia largura, altura para trás e para a frente. */
const BOXES: Record<string, { half: number; back: number; front: number }> = {
  'house-maelis': { half: 66, back: 74, front: 3 },
  'house-forge': { half: 60, back: 62, front: 3 },
  'house-dojo': { half: 64, back: 66, front: 3 },
  'house-orange': { half: 50, back: 60, front: 3 },
  'house-teal': { half: 50, back: 60, front: 3 },
  stall: { half: 41, back: 34, front: 3 },
  fence: { half: 20, back: 8, front: 8 },
  crate: { half: 12, back: 9, front: 3 },
};

/** Bases redondas, com o centro um pouco acima do pé do desenho. */
const ROUNDS: Record<string, { rx: number; ry: number; up: number }> = {
  fountain: { rx: 41, ry: 18, up: 16 },
  well: { rx: 21, ry: 11, up: 9 },
  'tree-round': { rx: 11, ry: 6, up: 3 },
  'tree-blossom': { rx: 11, ry: 6, up: 3 },
  'tree-pine': { rx: 11, ry: 6, up: 3 },
  bush: { rx: 17, ry: 8, up: 5 },
  barrel: { rx: 11, ry: 6, up: 4 },
  anvil: { rx: 14, ry: 7, up: 4 },
  dummy: { rx: 9, ry: 5, up: 2 },
  lamp: { rx: 8, ry: 4, up: 2 },
};

const inside = ({ x, y }: Point, margin = 16) =>
  x > AURORA.bounds.left - margin &&
  x < AURORA.bounds.right + margin &&
  y > AURORA.bounds.top - margin &&
  y < AURORA.bounds.bottom + margin;

const CLOSED_GATE: Rect[] = [{ left: 440, right: 520, top: 692, bottom: 756 }];
/** Aberto, só os pilares bloqueiam. */
const OPEN_GATE: Rect[] = [
  { left: 436, right: 463, top: 736, bottom: 756 },
  { left: 497, right: 524, top: 736, bottom: 756 },
];

const solids = [...BUILDINGS, ...PROPS, ...FOREST.filter((tree) => inside(tree))];

const rects: Rect[] = solids.flatMap(({ kind, x, y }) => {
  const box = BOXES[kind];
  return box
    ? [{ left: x - box.half, right: x + box.half, top: y - box.back, bottom: y + box.front }]
    : [];
});

const { pond } = AURORA;
const rounds: Ellipse[] = [
  { ...pond, rx: pond.rx + 8, ry: pond.ry + 6 },
  ...auroraNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
  ...solids.flatMap(({ kind, x, y }) => {
    const base = ROUNDS[kind];
    return base ? [{ x, y: y - base.up, rx: base.rx, ry: base.ry }] : [];
  }),
];

/** Aplica os limites e obstáculos da vila a uma posição. */
export function resolveVillageCollision(point: Point, gateOpen: boolean): Point {
  let position = keepInsideRect(point, AURORA.bounds);
  for (const rect of [...rects, ...(gateOpen ? OPEN_GATE : CLOSED_GATE)])
    position = keepOutsideRect(position, rect);
  for (const round of rounds) position = keepOutside(position, round);
  return position;
}

/** Projéteis param nas casas e no portão. */
export function isVillageBlocked(point: Point): boolean {
  return [...rects, ...CLOSED_GATE].some((rect) => keepOutsideRect(point, rect) !== point);
}
