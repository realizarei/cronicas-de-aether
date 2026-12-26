import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A casa do sonho vista por dentro do pesadelo. O chão é pintado por tools/art/dream.mjs. */
export const NIGHTMARE_ROOM = {
  name: 'Pesadelo',
  width: 640,
  height: 440,
  floor: { left: 34, right: 606, top: 104, bottom: 414 } as Rect,
  spawn: { x: 320, y: 384 } as Point,
  boss: { x: 320, y: 176 } as Point,
  center: { x: 320, y: 262 } as Point,
  logs: [
    { x: 84, y: 150 },
    { x: 556, y: 372 },
    { x: 556, y: 150 },
    { x: 84, y: 372 },
  ] as readonly Point[],
  door: { x: 320, y: 106 } as Point,
  /** Os móveis viram montanhas: cada um é um esconderijo, do começo até a porta. */
  spots: [
    { kind: 'table', x: 188, y: 346 },
    { kind: 'chair', x: 304, y: 282 },
    { kind: 'bigbed', x: 440, y: 232 },
    { kind: 'wardrobe', x: 312, y: 176 },
  ] as readonly (Point & { kind: string })[],
  /** Meia largura e meia altura do esconderijo, em volta do pé do móvel. */
  cover: { x: 36, y: 20 },
};

/** Posições na vila do sonho, sobre o mapa de Aurora. */
export const DREAM = {
  roof: { x: 566, y: 190 } as Point,
  door: { x: 600, y: 310 } as Point,
  supper: { x: 600, y: 560 } as Point,
  seats: {
    bram: { x: 452, y: 540 },
    ivo: { x: 746, y: 540 },
    'maelis-menina': { x: 540, y: 578 },
    mercador: { x: 668, y: 578 },
  } as Record<string, Point>,
};

/** Onde há uma cama para viajar, pelo nome da cena. */
export const BEDS: Record<string, Point> = {
  Arena: { x: 566, y: 316 },
  Library: { x: 150, y: 268 },
  Eve: { x: 690, y: 800 },
  Ashes: { x: 690, y: 800 },
  Horava: { x: 560, y: 760 },
  Coral: { x: 560, y: 760 },
  Lumen: { x: 96, y: 420 },
  Oca: { x: 92, y: 420 },
  Umbravel: { x: 92, y: 232 },
  Trincalia: { x: 92, y: 196 },
  Ossalia: { x: 92, y: 520 },
  Vitralia: { x: 130, y: 350 },
  Cristalys: { x: 524, y: 392 },
  Brasaforte: { x: 480, y: 826 },
  Ambarra: { x: 440, y: 956 },
  Raizalta: { x: 520, y: 880 },
};
