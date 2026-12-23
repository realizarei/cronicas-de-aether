import { AURORA, BUILDINGS, FOREST, PARTY, PROPS } from '@/content/maps/aurora';
import { auroraNpcs, duda } from '@/content/npcs/aurora';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect, keepOutsideRect, type Rect } from '@/core/movement/rect';

/** Tamanho da base que bloqueia a passagem: meia largura, altura para trás e para a frente. */
const BOXES: Record<string, { half: number; back: number; front: number }> = {
  'house-maelis': { half: 84, back: 88, front: 3 },
  'house-forge': { half: 76, back: 78, front: 3 },
  'house-dojo': { half: 88, back: 78, front: 3 },
  'house-orange': { half: 64, back: 78, front: 3 },
  'house-teal': { half: 66, back: 78, front: 3 },
  stall: { half: 62, back: 40, front: 3 },
  fence: { half: 25, back: 8, front: 5 },
  crate: { half: 16, back: 12, front: 3 },
  bench: { half: 27, back: 11, front: 2 },
  'feast-table': { half: 44, back: 18, front: 2 },
  stage: { half: 44, back: 20, front: 2 },
  woodpile: { half: 31, back: 18, front: 2 },
  veggies: { half: 58, back: 62, front: 0 },
  'hay-cart': { half: 46, back: 22, front: 0 },
};

/** Bases redondas, com o centro um pouco acima do pé do desenho. */
const ROUNDS: Record<string, { rx: number; ry: number; up: number }> = {
  fountain: { rx: 62, ry: 26, up: 22 },
  well: { rx: 31, ry: 16, up: 14 },
  'tree-round': { rx: 14, ry: 8, up: 4 },
  'tree-tall': { rx: 14, ry: 8, up: 4 },
  'tree-blossom': { rx: 14, ry: 8, up: 4 },
  'tree-pine': { rx: 13, ry: 8, up: 4 },
  bush: { rx: 25, ry: 11, up: 8 },
  'bush-berry': { rx: 25, ry: 11, up: 8 },
  barrel: { rx: 14, ry: 8, up: 5 },
  anvil: { rx: 19, ry: 9, up: 6 },
  dummy: { rx: 11, ry: 6, up: 2 },
  lamp: { rx: 9, ry: 5, up: 3 },
  'flower-bed': { rx: 40, ry: 14, up: 14 },
  'flower-pot': { rx: 12, ry: 7, up: 4 },
  beehive: { rx: 17, ry: 8, up: 5 },
  rock: { rx: 23, ry: 11, up: 8 },
  signpost: { rx: 9, ry: 5, up: 3 },
};

const inside = ({ x, y }: Point, margin = 16) =>
  x > AURORA.bounds.left - margin &&
  x < AURORA.bounds.right + margin &&
  y > AURORA.bounds.top - margin &&
  y < AURORA.bounds.bottom + margin;

const { gate, ledge, stairs, creek, pond, width } = AURORA;
const CLOSED_GATE: Rect[] = [
  { left: gate.x - 68, right: gate.x + 68, top: gate.y - 56, bottom: gate.y + 10 },
];
/** Aberto, só os pilares bloqueiam. */
const OPEN_GATE: Rect[] = [
  { left: gate.x - 68, right: gate.x - 36, top: gate.y - 14, bottom: gate.y + 10 },
  { left: gate.x + 36, right: gate.x + 68, top: gate.y - 14, bottom: gate.y + 10 },
];
/** O penhasco inteiro, menos a escadaria. */
const CLIFF: Rect[] = [
  { left: -200, right: stairs.left + 6, top: ledge.top - 4, bottom: ledge.bottom + 6 },
  { left: stairs.right - 6, right: width + 200, top: ledge.top - 4, bottom: ledge.bottom + 6 },
];
/** O riacho vira uma fileira de círculos que se encostam. */
const WATER: Ellipse[] = creek.points.slice(1).flatMap(([x, y], i) => {
  const [fromX, fromY] = creek.points[i] ?? [x, y];
  const count = Math.ceil(Math.hypot(x - fromX, y - fromY) / 14);
  return Array.from({ length: count }, (_, step) => ({
    x: fromX + ((x - fromX) * step) / count,
    y: fromY + ((y - fromY) * step) / count,
    rx: creek.width / 2 + 9,
    ry: creek.width / 2 + 4,
  }));
});

const solids = [...BUILDINGS, ...PROPS, ...PARTY, ...FOREST.filter((tree) => inside(tree))];

const rects: Rect[] = [
  ...CLIFF,
  ...solids.flatMap(({ kind, x, y }) => {
    const box = BOXES[kind];
    return box
      ? [{ left: x - box.half, right: x + box.half, top: y - box.back, bottom: y + box.front }]
      : [];
  }),
];

const rounds: Ellipse[] = [
  { ...pond, rx: pond.rx + 8, ry: pond.ry + 8 },
  ...WATER,
  ...[...auroraNpcs, duda].map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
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

const STOPPERS = [...rects, ...CLOSED_GATE];

/** Projéteis param nas casas, no penhasco e no portão. */
export function isVillageBlocked(point: Point): boolean {
  return STOPPERS.some((rect) => keepOutsideRect(point, rect) !== point);
}
