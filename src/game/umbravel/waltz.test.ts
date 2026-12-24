import { describe, expect, it } from 'vitest';
import { MORVAN } from '@/content/umbravel';
import { BAR_MS, beatAt, closingAt, isOpenAt, swordReach } from './waltz';

describe('a valsa de Morvan', () => {
  it('tem três tempos, e a guarda abre no primeiro', () => {
    expect([0, 1, 2].map((i) => beatAt(i * MORVAN.beatMs + 5))).toEqual([0, 1, 2]);
    expect(isOpenAt(5)).toBe(true);
    expect(isOpenAt(BAR_MS + 5)).toBe(true);
    expect(isOpenAt(MORVAN.beatMs * 2)).toBe(false);
    expect(isOpenAt(BAR_MS - 10)).toBe(true);
  });

  it('o anel se fecha até a hora de bater', () => {
    const start = closingAt(MORVAN.open.after + 1);
    const end = closingAt(BAR_MS - MORVAN.open.before - 1);
    expect(start).toBeLessThan(0.02);
    expect(end).toBeGreaterThan(0.98);
  });

  it('a espada encolhe junto com a vida do herói', () => {
    expect(swordReach(1)).toBe(MORVAN.sword.most);
    expect(swordReach(0)).toBe(MORVAN.sword.least);
    expect(swordReach(0.5)).toBeGreaterThan(swordReach(0.2));
  });
});
