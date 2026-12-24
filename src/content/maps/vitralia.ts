import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** A cidade de vidro. O chão é pintado por tools/art/vitralia.mjs. */
export const CITY = {
  name: 'Vitrália',
  width: 640,
  height: 440,
  floor: { left: 24, right: 616, top: 132, bottom: 420 } as Rect,
  spawn: { x: 320, y: 392 } as Point,
  /** A porta do museu, no norte. */
  door: { x: 320, y: 136 } as Point,
  /** O canal de vidro, e a ponte por onde se passa. */
  canal: { top: 238, bottom: 272 },
  bridge: { left: 292, right: 348 },
  houses: [
    { x: 96, y: 190 },
    { x: 544, y: 190 },
    { x: 548, y: 374 },
    { x: 214, y: 176 },
    { x: 430, y: 176 },
  ] as readonly Point[],
  trees: [
    { x: 46, y: 300 },
    { x: 176, y: 392 },
    { x: 452, y: 410 },
    { x: 596, y: 296 },
  ] as readonly Point[],
};

export type CaseId = 'noiva' | 'padeiro' | 'menino' | 'carteira';

/** O museu. Os pisos finos (`chimes`) cantam quando alguém pisa. */
export const MUSEUM = {
  name: 'Museu de Vitrália',
  width: 640,
  height: 470,
  floor: { left: 32, right: 608, top: 106, bottom: 448 } as Rect,
  spawn: { x: 320, y: 420 } as Point,
  /** A porta da sala mais funda. */
  door: { x: 320, y: 110 } as Point,
  cases: [
    { id: 'noiva', x: 140, y: 184 },
    { id: 'padeiro', x: 500, y: 184 },
    { id: 'menino', x: 108, y: 340 },
    { id: 'carteira', x: 532, y: 340 },
  ] as readonly (Point & { id: CaseId })[],
  chimes: [
    { x: 236, y: 372 },
    { x: 404, y: 372 },
    { x: 186, y: 260 },
    { x: 454, y: 260 },
    { x: 320, y: 292 },
    { x: 252, y: 176 },
    { x: 388, y: 176 },
    { x: 320, y: 214 },
  ] as readonly Point[],
  chimeRadius: 22,
};

/** A sala mais funda: a arena embaixo, o corredor da fuga e, no fim, as duas vitrines. */
export const RELIQUARY = {
  name: 'A sala mais funda',
  width: 480,
  height: 1080,
  arena: { left: 24, right: 456, top: 764, bottom: 1054 } as Rect,
  corridor: { left: 146, right: 334, top: 220, bottom: 780 } as Rect,
  deep: { left: 80, right: 400, top: 96, bottom: 236 } as Rect,
  spawn: { x: 240, y: 1030 } as Point,
  boss: { x: 240, y: 850 } as Point,
  /** As vitrines que se enchem de areia. */
  sand: { naya: { x: 108, y: 930 } as Point, vesper: { x: 372, y: 930 } as Point },
  /** Onde o Relicário para e revida na fuga. */
  stops: [
    { x: 240, y: 640 },
    { x: 240, y: 450 },
    { x: 240, y: 290 },
  ] as readonly Point[],
  /** A vitrine dele. */
  own: { x: 330, y: 138 } as Point,
  /** A vitrine vazia, com o nome do Viajante. */
  empty: { x: 164, y: 138 } as Point,
};
