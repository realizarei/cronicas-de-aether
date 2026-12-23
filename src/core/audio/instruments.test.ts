import { describe, expect, it } from 'vitest';
import { instruments, makeSample, type Voice } from './instruments';
import { hertz } from './pitch';

describe('instrumentos', () => {
  it('cada um soa sem estourar e termina em silêncio', () => {
    for (const voice of Object.keys(instruments) as Voice[]) {
      const sample = makeSample(voice, hertz('A3'));
      let peak = 0;
      for (const value of sample) peak = Math.max(peak, Math.abs(value));
      expect(peak, voice).toBeGreaterThan(0.2);
      expect(peak, voice).toBeLessThanOrEqual(1);
      expect(Math.abs(sample.at(-1) ?? 1), voice).toBeLessThan(0.001);
    }
  });
});
