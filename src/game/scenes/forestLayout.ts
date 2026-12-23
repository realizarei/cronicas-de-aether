import { CLEARINGS, WHISPER_PROPS, WHISPERS } from '@/content/maps/whispers';
import { type Ellipse, keepInsideAny, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect, type Rect } from '@/core/movement/rect';

/** Bases redondas das coisas do chão, com o centro um pouco acima do pé do desenho. */
const ROUNDS: Record<string, { rx: number; ry: number; up: number }> = {
  rock: { rx: 25, ry: 12, up: 9 },
  stump: { rx: 20, ry: 10, up: 6 },
  log: { rx: 38, ry: 11, up: 9 },
  mushroom: { rx: 14, ry: 6, up: 4 },
  bones: { rx: 24, ry: 8, up: 6 },
  signpost: { rx: 8, ry: 4, up: 2 },
};

const { pond, barrier } = WHISPERS;
const solids: Ellipse[] = WHISPER_PROPS.flatMap(({ kind, x, y }) => {
  const base = ROUNDS[kind];
  return base ? [{ x, y: y - base.up, rx: base.rx, ry: base.ry }] : [];
});
const water: Ellipse = { ...pond, rx: pond.rx + 8, ry: pond.ry + 6 };
const goo: Rect = {
  left: barrier.x - 100,
  right: barrier.x + 100,
  top: barrier.y - 28,
  bottom: barrier.y + 60,
};

const OPEN_AREAS = [...CLEARINGS, WHISPERS.passage];

/** Aplica as bordas das clareiras e os obstáculos da floresta a uma posição. */
export function resolveForestCollision(point: Point, passageOpen: boolean): Point {
  let position = keepInsideAny(point, passageOpen ? OPEN_AREAS : CLEARINGS);
  if (!passageOpen) position = keepOutsideRect(position, goo);
  for (const solid of [...solids, water]) position = keepOutside(position, solid);
  return position;
}

/** Projéteis passam por cima da água e das coisas baixas, mas param na mata. */
export function isForestBlocked(point: Point): boolean {
  const { x, y } = keepInsideAny(point, OPEN_AREAS);
  return Math.hypot(x - point.x, y - point.y) > 14;
}
