import { describe, expect, it } from 'vitest';
import { HEAVY, heavyAt, JUMP, jumpHeight, SUN_BLOW, sunCharge } from './moves';

describe('golpe pesado e pulo', () => {
  it('a carga vai do mínimo ao máximo e não passa', () => {
    expect(heavyAt(HEAVY.damage, 0)).toBe(HEAVY.damage[0]);
    expect(heavyAt(HEAVY.damage, 5)).toBe(HEAVY.damage[1]);
  });

  it('o segundo nível só começa depois da carga cheia', () => {
    expect(sunCharge(HEAVY.chargeMs)).toBe(0);
    expect(sunCharge(HEAVY.chargeMs + SUN_BLOW.extraMs)).toBe(1);
    expect(sunCharge(99999)).toBe(1);
  });

  it('o pulo sai do chão e volta para ele', () => {
    expect([jumpHeight(0), jumpHeight(0.5), jumpHeight(1)]).toEqual([0, JUMP.height, 0]);
  });
});
