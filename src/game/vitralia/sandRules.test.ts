import { describe, expect, it } from 'vitest';
import { SAND } from '@/content/vitralia';
import { isOnSide, judgeBlow, nextSide, SIDES } from './sandRules';

const foot = { x: 100, y: 100 };

describe('vitrines de areia', () => {
  it('só conta o golpe do lado da luz', () => {
    expect(isOnSide({ x: 100, y: 130 }, foot, 'down')).toBe(true);
    expect(isOnSide({ x: 70, y: 100 }, foot, 'left')).toBe(true);
    expect(isOnSide({ x: 130, y: 100 }, foot, 'left')).toBe(false);
  });

  it('bater com o ponto apagado racha a outra, depois de uma folga', () => {
    const state = { sand: 0, hits: 1, side: 'down' as const, dim: SAND.dimMs };
    expect(judgeBlow(state, true)).toBe('ignored');
    expect(judgeBlow({ ...state, dim: 100 }, true)).toBe('cracks');
    expect(judgeBlow({ ...state, dim: 0 }, true)).toBe('good');
    expect(judgeBlow({ ...state, dim: 0 }, false)).toBe('cracks');
  });

  it('a luz sempre muda de lado', () => {
    for (const side of SIDES)
      for (const roll of [0, 0.5, 0.99]) expect(nextSide(side, () => roll)).not.toBe(side);
  });
});
