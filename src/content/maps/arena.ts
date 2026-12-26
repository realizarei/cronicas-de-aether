import type { Point } from '../../core/movement/ellipse';
import type { Rect } from '../../core/movement/rect';

/** O pátio do coliseu. O chão e a arquibancada são pintados por tools/art/arena.mjs. */
export const ARENA = {
  name: 'Arenária',
  width: 640,
  height: 380,
  floor: { left: 22, right: 618, top: 160, bottom: 364 } as Rect,
  spawn: { x: 320, y: 236 } as Point,
  gate: { x: 320, y: 148 } as Point,
  bar: { x: 110, y: 212 } as Point,
  book: { x: 470, y: 206 } as Point,
  trophy: { x: 552, y: 192 } as Point,
};

export const ARENA_FINAL = {
  name: 'A Final',
  width: 600,
  height: 380,
  floor: { x: 300, y: 248, rx: 232, ry: 100 },
  spawn: { x: 300, y: 300 } as Point,
  zuzu: { x: 300, y: 196 } as Point,
};
