import { describe, expect, it } from 'vitest';
import { DIRECTIONS, type Direction, turnToward } from './direction';

const path = (from: Direction, to: Direction) => {
  const seen: Direction[] = [];
  for (let at = from; at !== to && seen.length < 9; ) {
    at = turnToward(at, to);
    seen.push(at);
  }
  return seen;
};

describe('virar', () => {
  it('passa pelas direções do meio, pelo lado mais curto', () => {
    expect(path('down', 'right')).toEqual(['down-right', 'right']);
    expect(path('down-right', 'left')).toHaveLength(3);
    expect(path('up', 'up')).toEqual([]);
  });

  it('nunca leva mais de meia volta', () => {
    for (const from of DIRECTIONS)
      for (const to of DIRECTIONS) expect(path(from, to).length).toBeLessThanOrEqual(4);
  });
});
