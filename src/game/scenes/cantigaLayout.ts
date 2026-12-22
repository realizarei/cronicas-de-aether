import {
  CANTIGA,
  CANTIGA_ISLANDS,
  CANTIGA_PATHS,
  CANTIGA_PROPS,
  type FerryEnd,
} from '@/content/maps/cantiga';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect, type Rect } from '@/core/movement/rect';
import { type Bridge, bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

const islands = CANTIGA_ISLANDS.map((island) => inset(island, 11));
const paths = bridgesAlong(CANTIGA_PATHS, 8);

const FEET: Record<string, { rx: number; ry: number; dx?: number }> = {
  'paper-lantern': { rx: 7, ry: 4, dx: -7 },
  reeds: { rx: 13, ry: 6 },
  'vine-post': { rx: 12, ry: 6 },
  'fish-rack': { rx: 32, ry: 7 },
};

const houses: Rect[] = CANTIGA_PROPS.flatMap(({ kind, x, y }) =>
  kind.startsWith('house') ? [{ left: x - 33, right: x + 33, top: y - 26, bottom: y + 3 }] : [],
);

const rounds: Ellipse[] = [
  { x: CANTIGA.lotus.x, y: CANTIGA.lotus.y - 2, rx: 40, ry: 17 },
  ...CANTIGA_PROPS.flatMap(({ kind, x, y }) => {
    const feet = FEET[kind];
    return feet ? [{ x: x + (feet.dx ?? 0), y: y - 2, rx: feet.rx, ry: feet.ry }] : [];
  }),
];

/** Do chão firme até o meio de cada folha encostada na margem. */
const gangway = ({ x, y, shore }: FerryEnd): Bridge => ({ from: shore, to: { x, y }, half: 11 });

/** Mantém o jogador nas ilhas, nas vitórias-régias e nas folhas que estiverem encostadas. */
export function resolveCantigaCollision(
  point: Point,
  people: readonly Point[],
  docks: readonly FerryEnd[],
): Point {
  const bridges = [...paths, ...docks.map(gangway)];
  let position = keepOnWalkways(point, islands, bridges);
  for (const house of houses) position = keepOutsideRect(position, house);
  for (const { x, y } of people) position = keepOutside(position, { x, y: y - 2, rx: 14, ry: 8 });
  for (const round of rounds) position = keepOutside(position, round);
  return keepOnWalkways(position, islands, bridges);
}
