import { DECKS, MARAVEU, MARAVEU_PROPS } from '@/content/maps/maraveu';
import { BARRIER_HALF, BARRIERS, REEF, REEF_PROPS, SLABS } from '@/content/maps/reef';
import type { Prop } from '@/content/maps/types';
import { maraveuNpcs } from '@/content/npcs/maraveu';
import { type Ellipse, keepOutside, type Point } from '@/core/movement/ellipse';
import { keepInsideRect, keepOutsideRect, type Rect } from '@/core/movement/rect';

const FEET: Record<string, { rx: number; ry: number; up: number }> = {
  wreck: { rx: 88, ry: 16, up: 10 },
  palm: { rx: 9, ry: 5, up: 3 },
  spire: { rx: 28, ry: 13, up: 10 },
  lantern: { rx: 8, ry: 5, up: 3 },
  shell: { rx: 66, ry: 22, up: 16 },
  throne: { rx: 42, ry: 13, up: 9 },
  mast: { rx: 8, ry: 5, up: 3 },
  'fish-stall': { rx: 46, ry: 11, up: 8 },
  'map-stall': { rx: 46, ry: 11, up: 8 },
};
const CABIN = { rx: 44, ry: 16, up: 12 };
const feetOf = (props: readonly Prop[]): Ellipse[] =>
  props.map(({ kind, x, y }) => {
    const { rx, ry, up } = FEET[kind] ?? CABIN;
    return { x, y: y - up, rx, ry };
  });

const reefThings = feetOf(REEF_PROPS);
const cityThings = [
  ...feetOf(MARAVEU_PROPS),
  ...maraveuNpcs.map(({ x, y }) => ({ x, y: y - 2, rx: 14, ry: 8 })),
];

const barrierRect = (y: number): Rect => ({
  left: -200,
  right: REEF.width + 200,
  top: y - BARRIER_HALF,
  bottom: y + BARRIER_HALF,
});

/** Se a barreira segura quem está nesta maré. Coral barra na seca; correnteza, na cheia. */
export const isBarred = (kind: 'coral' | 'current', isHigh: boolean) =>
  (kind === 'coral') !== isHigh;

/** Mantém quem anda ou nada dentro do recife e do lado certo de cada barreira. Sem maré, passa. */
export function resolveReefCollision(point: Point, isHigh: boolean | undefined): Point {
  let position = keepInsideRect(point, REEF.bounds);
  for (const thing of reefThings) position = keepOutside(position, thing);
  for (const { kind, y } of BARRIERS)
    if (isHigh !== undefined && isBarred(kind, isHigh))
      position = keepOutsideRect(position, barrierRect(y));
  return position;
}

const isOn = ({ x, y, rx, ry }: Ellipse, point: Point) =>
  Math.hypot((point.x - x) / rx, (point.y - y) / ry) < 1;

/** Na praia ou em cima de uma laje, a água não alcança. */
export const isDryOnReef = (point: Point): boolean =>
  point.y < REEF.beach || SLABS.some((slab) => isOn(slab, point));

export function resolveMaraveuCollision(point: Point): Point {
  let position = keepInsideRect(point, MARAVEU.bounds);
  for (const thing of cityThings) position = keepOutside(position, thing);
  return keepInsideRect(position, MARAVEU.bounds);
}

export const isOnDeck = ({ x, y }: Point): boolean =>
  DECKS.some(({ left, right, top, bottom }) => x > left && x < right && y > top && y < bottom);
