import { describe, expect, it } from 'vitest';
import { BEAT_MS, beatBetween, pulseAt, ventPhase } from './heartbeat';

describe('batida do coração', () => {
  it('avisa antes de cuspir fogo, e só no próprio turno', () => {
    expect(ventPhase(BEAT_MS - 100, 1)).toBe('warn');
    expect(ventPhase(BEAT_MS + 100, 1)).toBe('burst');
    expect(ventPhase(BEAT_MS - 100, 0)).toBe('rest');
    expect(ventPhase(BEAT_MS + 100, 0)).toBe('rest');
    expect(ventPhase(BEAT_MS * 2 + 100, 0)).toBe('burst');
    expect(ventPhase(BEAT_MS * 1.5, 1)).toBe('rest');
  });

  it('não queima quem acabou de chegar', () => {
    expect(ventPhase(50, 0)).toBe('rest');
  });

  it('acende na batida e apaga depois', () => {
    expect(pulseAt(BEAT_MS + 290)).toBeGreaterThan(0.9);
    expect(pulseAt(BEAT_MS + 2500)).toBeLessThan(0.05);
    expect(beatBetween(BEAT_MS - 5, BEAT_MS + 5)).toBe(true);
    expect(beatBetween(BEAT_MS + 5, BEAT_MS + 15)).toBe(false);
  });
});
