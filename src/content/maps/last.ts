import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** Uma sala por dentro da Estrela. As cinco usam o mesmo chão, com as coisas de cada reino. */
export const STAR_ROOM = {
  name: 'Por dentro da Estrela',
  width: 560,
  height: 380,
  floor: { left: 60, right: 500, top: 130, bottom: 340 } as Rect,
  spawn: { x: 280, y: 316 } as Point,
  ways: {
    west: { x: 66, y: 232 } as Point,
    north: { x: 280, y: 134 } as Point,
    east: { x: 494, y: 232 } as Point,
  },
};
/** O caminho certo, e o que há em cada sala: pasta, desenho e lugar. */
export const STAR_ROOMS: readonly {
  way: keyof typeof STAR_ROOM.ways;
  props: readonly { art: string; x: number; y: number }[];
}[] = [
  {
    way: 'north',
    props: [
      { art: 'village/tree-blossom', x: 140, y: 186 },
      { art: 'village/bush', x: 420, y: 190 },
      { art: 'village/well', x: 180, y: 300 },
      { art: 'village/tree-round', x: 450, y: 320 },
    ],
  },
  {
    way: 'west',
    props: [
      { art: 'azhar/ruin', x: 180, y: 190 },
      { art: 'azhar/palm', x: 400, y: 180 },
      { art: 'azhar/outcrop', x: 430, y: 310 },
    ],
  },
  {
    way: 'east',
    props: [
      { art: 'sea/lantern', x: 150, y: 190 },
      { art: 'sea/boat', x: 400, y: 190 },
      { art: 'sea/shells', x: 190, y: 310 },
      { art: 'sea/chart', x: 420, y: 316 },
    ],
  },
  {
    way: 'north',
    props: [
      { art: 'clock/gear-lamp', x: 150, y: 190 },
      { art: 'clock/stand-clock', x: 410, y: 190 },
      { art: 'clock/sundial', x: 180, y: 310 },
    ],
  },
  {
    way: 'west',
    props: [
      { art: 'ice/statue', x: 280, y: 216 },
      { art: 'ice/crystal', x: 420, y: 190 },
      { art: 'ice/snow-pine', x: 150, y: 320 },
      { art: 'ice/snow-pine', x: 440, y: 324 },
    ],
  },
];

/** A planície onde tudo termina. */
export const LAST_PLAIN = {
  name: 'A última porta',
  width: 620,
  height: 460,
  floor: { left: 36, right: 584, top: 130, bottom: 430 } as Rect,
  spawn: { x: 310, y: 372 } as Point,
  boss: { x: 310, y: 236 } as Point,
};

/** A volta para casa, a pé: da planície até a vila, da esquerda para a direita. */
export const HOME_ROAD = {
  name: 'O caminho de casa',
  width: 3200,
  height: 360,
  floor: { left: 24, right: 3170, top: 190, bottom: 328 } as Rect,
  spawn: { x: 70, y: 262 } as Point,
  /** Onde cada poder vai embora. */
  steps: [320, 600, 880, 1160, 1440, 1720, 2000] as readonly number[],
  houses: [
    { x: 2260, y: 204, kind: 'house-orange' },
    { x: 2450, y: 200, kind: 'house-forge' },
    { x: 2640, y: 204, kind: 'house-teal' },
    { x: 3040, y: 206, kind: 'house-maelis' },
  ] as readonly (Point & { kind: string })[],
  /** Janelas acesas: uma por promessa cumprida. */
  windows: [
    { x: 2226, y: 160 },
    { x: 2300, y: 160 },
    { x: 2410, y: 158 },
    { x: 2492, y: 158 },
    { x: 2604, y: 160 },
    { x: 2676, y: 160 },
    { x: 2990, y: 150 },
    { x: 3090, y: 150 },
  ] as readonly Point[],
  stage: { x: 2830, y: 216 } as Point,
  door: { x: 3040, y: 212 } as Point,
};

/** A sala da Maelis. */
export const MAELIS_HOUSE = {
  name: 'Casa da Maelis',
  width: 480,
  height: 300,
  floor: { left: 54, right: 426, top: 140, bottom: 272 } as Rect,
  spawn: { x: 240, y: 258 } as Point,
  table: { x: 240, y: 208 } as Point,
  seats: { hero: { x: 192, y: 206 } as Point, maelis: { x: 288, y: 206 } as Point },
  bed: { x: 372, y: 172 } as Point,
};
