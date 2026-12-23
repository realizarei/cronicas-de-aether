import { AMBARRA, AMBARRA_PROPS, MIRRORS } from '@/content/maps/ambarra';
import { DUNE_PROPS, ROCKS, SHELTERS } from '@/content/maps/dunes';
import { ambarraNpcs } from '@/content/npcs/ambarra';
import { barnabe } from '@/content/npcs/oasis';
import { type Ellipse, keepInsideAny, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect, keepOutsideRect, type Rect } from '@/core/movement/rect';
import { inset } from '@/core/movement/walkways';

const HOUSE = { half: 42, back: 30, front: 4 };
const STALL = { half: 38, back: 18, front: 3 };
const BOXES: Record<string, { half: number; back: number; front: number }> = {
  palace: { half: 160, back: 80, front: 6 },
  temple: { half: 74, back: 60, front: 4 },
  'house-dome': HOUSE,
  'house-tall': { ...HOUSE, half: 38 },
  'house-flat': { ...HOUSE, half: 52 },
  statue: { half: 38, back: 20, front: 4 },
  'stall-spice': STALL,
  'stall-fruit': STALL,
  'stall-rug': STALL,
  'stall-lamp': STALL,
  teapot: { half: 40, back: 12, front: 3 },
};
const ROUNDS: Record<string, { rx: number; ry: number; up: number }> = {
  cistern: { rx: 52, ry: 22, up: 20 },
  jars: { rx: 24, ry: 9, up: 5 },
  brazier: { rx: 9, ry: 5, up: 2 },
  lens: { rx: 15, ry: 7, up: 3 },
  palm: { rx: 8, ry: 5, up: 2 },
  pillar: { rx: 26, ry: 12, up: 6 },
  column: { rx: 15, ry: 7, up: 3 },
  'column-broken': { rx: 15, ry: 7, up: 3 },
  cactus: { rx: 9, ry: 5, up: 2 },
};

const roundsOf = (things: readonly (Point & { kind: string })[]): Ellipse[] =>
  things.flatMap(({ kind, x, y }) => {
    const base = ROUNDS[kind];
    return base ? [{ x, y: y - base.up, rx: base.rx, ry: base.ry }] : [];
  });
const feetOf = ({ x, y }: Point): Ellipse => ({ x, y: y - 2, rx: 14, ry: 8 });

/** Onde fica o pé de um espelho, cujo vidro está na altura do feixe. */
export const MIRROR_FOOT = 24;

const walls: Rect[] = AMBARRA_PROPS.flatMap(({ kind, x, y }) => {
  const box = BOXES[kind];
  return box
    ? [{ left: x - box.half, right: x + box.half, top: y - box.back, bottom: y + box.front }]
    : [];
});
walls.push({
  left: AMBARRA.mine.x - 48,
  right: AMBARRA.mine.x + 48,
  top: AMBARRA.mine.y - 34,
  bottom: AMBARRA.mine.y + 3,
});
const cityRounds: Ellipse[] = [
  { x: AMBARRA.dock.x, y: AMBARRA.dock.y - 8, rx: 52, ry: 13 },
  feetOf(barnabe),
  ...roundsOf(AMBARRA_PROPS),
  ...MIRRORS.map(({ x, y }) => ({ x, y: y + MIRROR_FOOT - 4, rx: 14, ry: 6 })),
];

/** Mantém o jogador nas ruas de Âmbarra. `away` são os moradores que saíram da cidade. */
export function resolveAmbarraCollision(point: Point, away: readonly string[] = []): Point {
  let position = keepInsideRect(point, AMBARRA.bounds);
  for (const npc of ambarraNpcs)
    if (!away.includes(npc.id)) position = keepOutside(position, feetOf(npc));
  for (const wall of walls) position = keepOutsideRect(position, wall);
  for (const round of cityRounds) position = keepOutside(position, round);
  return position;
}

const rocks = ROCKS.map((rock) => inset(rock, 9));
const duneRounds: Ellipse[] = roundsOf([
  ...DUNE_PROPS,
  ...SHELTERS.map((spot) => ({ kind: 'pillar', ...spot })),
]);

const aroundThings = (point: Point) =>
  duneRounds.reduce((position, round) => keepOutside(position, round), point);

/** Andando, o jogador não sai da rocha nem atravessa os pilares. */
export const resolveDunesCollision = (point: Point): Point =>
  keepInsideAny(aroundThings(keepInsideAny(point, rocks)), rocks);

/** Levado pelo vento, ele só para nos pilares. */
export const driftOnDunes = aroundThings;

/** Se há rocha debaixo dos pés. */
export const isOnRock = (point: Point): boolean => keepInsideAny(point, ROCKS) === point;

export const isPillarAt = (point: Point): boolean =>
  duneRounds.some((round) => round.rx > 20 && keepOutside(point, round) !== point);
