import { describe, expect, it } from 'vitest';
import { inLee, WIND, windAt } from './wind';

describe('vento do deserto', () => {
  it('avisa antes de soprar e troca de lado', () => {
    const cycle = WIND.calmMs + WIND.warnMs + WIND.gustMs;
    expect(windAt(0)).toMatchObject({ phase: 'calm', direction: 1, force: 0 });
    expect(windAt(WIND.calmMs + 10)).toMatchObject({ phase: 'warn', force: 0 });
    expect(windAt(WIND.calmMs + WIND.warnMs + 1000)).toMatchObject({ phase: 'gust', force: 1 });
    expect(windAt(cycle + 10).direction).toBe(-1);
  });

  it('só protege do lado de trás do pilar', () => {
    const pillar = [{ x: 100, y: 100 }];
    expect(inLee({ x: 140, y: 104 }, pillar, 1)).toBe(true);
    expect(inLee({ x: 60, y: 104 }, pillar, 1)).toBe(false);
    expect(inLee({ x: 60, y: 104 }, pillar, -1)).toBe(true);
    expect(inLee({ x: 140, y: 160 }, pillar, 1)).toBe(false);
  });
});
