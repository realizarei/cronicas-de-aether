import {
  RAIZALTA,
  RAIZALTA_BRIDGES,
  RAIZALTA_PLATFORMS,
  RAIZALTA_PROPS,
} from '@/content/maps/raizalta';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepOutsideRect, type Rect } from '@/core/movement/rect';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';

/** Folga entre o pé do personagem e a beira do tronco. */
const EDGE = 9;

const platforms = RAIZALTA_PLATFORMS.map((platform) => inset(platform, EDGE));
const bridges = bridgesAlong(RAIZALTA_BRIDGES, 6);

const HOUSE = { half: 33, back: 24, front: 3 };
const BOXES: Record<string, { half: number; back: number; front: number }> = {
  mother: { half: 128, back: 60, front: 4 },
  throne: { half: 28, back: 24, front: 2 },
  shrine: { half: 54, back: 24, front: 3 },
  stall: { half: 38, back: 24, front: 3 },
  'house-red': HOUSE,
  'house-gold': HOUSE,
  'house-violet': HOUSE,
  'house-bark': HOUSE,
};

const rects: Rect[] = RAIZALTA_PROPS.flatMap(({ kind, x, y }) => {
  const box = BOXES[kind];
  return box
    ? [{ left: x - box.half, right: x + box.half, top: y - box.back, bottom: y + box.front }]
    : [];
});

const feetOf = ({ x, y }: Point): Ellipse => ({ x, y: y - 2, rx: 14, ry: 8 });

const rounds: Ellipse[] = [
  // A Naya viaja, então quem monta a cena diz se ela está.
  ...raizaltaNpcs.filter(({ id }) => id !== 'naya').map(feetOf),
  { x: RAIZALTA.vinePost.x, y: RAIZALTA.vinePost.y - 2, rx: 12, ry: 6 },
  ...RAIZALTA_PROPS.flatMap(({ kind, x, y }) => {
    if (kind === 'sap') return [{ x, y: y - 14, rx: 41, ry: 20 }];
    if (kind === 'lantern') return [{ x: x - 4, y: y - 2, rx: 7, ry: 4 }];
    return [];
  }),
];

/** Mantém o jogador sobre os troncos e as pontes, sem atravessar casas e moradores. `people` são os que só às vezes estão lá. */
export function resolveRaizaltaCollision(point: Point, people: readonly Point[] = []): Point {
  let position = keepOnWalkways(point, platforms, bridges);
  for (const rect of rects) position = keepOutsideRect(position, rect);
  for (const person of people) position = keepOutside(position, feetOf(person));
  for (const round of rounds) position = keepOutside(position, round);
  return keepOnWalkways(position, platforms, bridges);
}

/** Onde o jogador para ao rezar. */
export const PRAYER_SPOT: Point = { x: RAIZALTA.shrine.x, y: RAIZALTA.shrine.y + 16 };
