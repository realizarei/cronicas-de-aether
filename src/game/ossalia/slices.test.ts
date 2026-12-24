import { describe, expect, it } from 'vitest';
import { REAPER_RING } from '@/content/maps/ossalia';
import { farIn, keepInRing, middleOf, nearestWhole, nextCut, sliceAt } from './slices';

describe('a roda cortada em fatias', () => {
  it('o meio de cada fatia está dentro dela', () => {
    for (let slice = 0; slice < REAPER_RING.slices; slice++)
      expect(sliceAt(REAPER_RING, middleOf(REAPER_RING, slice))).toBe(slice);
  });

  it('ninguém sai da roda', () => {
    const { x, y } = keepInRing(REAPER_RING, { x: 9999, y: -400 });
    expect(farIn(REAPER_RING, { x, y })).toBeLessThan(0.94);
  });

  it('nunca some mais do que o limite, e sempre sobra para onde voltar', () => {
    const gone: number[] = [];
    for (let i = 0; i < 20; i++) {
      const next = nextCut(REAPER_RING, i % 8, gone, 3, () => (i % 10) / 10);
      if (next !== null) gone.push(next);
    }
    expect(gone).toHaveLength(3);
    expect(new Set(gone).size).toBe(3);
    for (const slice of gone)
      expect(nearestWhole(REAPER_RING, slice, (s) => gone.includes(s))).not.toBeNull();
  });
});
