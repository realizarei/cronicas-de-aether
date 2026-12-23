import { describe, expect, it } from 'vitest';
import { HEAVY, heavyAt, JUMP, jumpHeight } from './moves';

describe('golpe pesado e pulo', () => {
  it('a carga vai do mínimo ao máximo e não passa', () => {
    expect(heavyAt(HEAVY.damage, 0)).toBe(1.5);
    expect(heavyAt(HEAVY.damage, 5)).toBe(3.4);
  });

  it('o pulo sai do chão e volta para ele', () => {
    expect([jumpHeight(0), jumpHeight(0.5), jumpHeight(1)]).toEqual([0, JUMP.height, 0]);
  });
});
