import { describe, expect, it } from 'vitest';
import { swingTip, turnToward } from './swing';

describe('pescoço da tartaruga', () => {
  it('aponta para baixo e vira para o lado certo', () => {
    expect(swingTip({ x: 10, y: 20 }, 100, 0)).toEqual({ x: 10, y: 120 });
    expect(swingTip({ x: 0, y: 0 }, 100, -0.5).x).toBeGreaterThan(0);
  });

  it('gira aos poucos e para no limite', () => {
    expect(turnToward(0, 1, 0.1, 0.5)).toBeCloseTo(0.1);
    expect(turnToward(0.45, 1, 0.1, 0.5)).toBeCloseTo(0.5);
    expect(turnToward(0.5, 0, 0.1, 0.5)).toBeCloseTo(0.4);
  });
});
