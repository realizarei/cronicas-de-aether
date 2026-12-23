import { describe, expect, it } from 'vitest';
import { isSwimming, TIDE, tideAt } from './tide';

describe('maré', () => {
  it('passa por cheia, vazante, seca e enchente', () => {
    const { fullMs, turnMs, dryMs } = TIDE;
    expect(tideAt(10).phase).toBe('full');
    expect(tideAt(fullMs + 10).phase).toBe('falling');
    expect(tideAt(fullMs + turnMs + 10).phase).toBe('dry');
    expect(tideAt(fullMs + turnMs + dryMs + 10).phase).toBe('rising');
    expect(tideAt(fullMs + turnMs * 2 + dryMs + 10).phase).toBe('full');
  });

  it('a água sobe e desce sem pular', () => {
    let before = tideAt(0).level;
    for (let time = 0; time < 50000; time += 16) {
      const { level } = tideAt(time);
      expect(Math.abs(level - before)).toBeLessThan(0.02);
      before = level;
    }
  });

  it('só se nada com água bastante', () => {
    expect(isSwimming(1)).toBe(true);
    expect(isSwimming(0)).toBe(false);
  });
});
