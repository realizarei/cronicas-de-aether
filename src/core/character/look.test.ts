import { describe, expect, it } from 'vitest';
import { cycle, type Look, type LookLimits, repairLook } from './look';

const usual: Look = {
  skin: 0,
  hair: 'short',
  hairColor: 1,
  eyes: 2,
  detail: 'none',
  outfit: 0,
  hat: true,
};
const limits: LookLimits = {
  skin: 5,
  hairColor: 12,
  eyes: 10,
  outfit: 11,
  hair: ['short', 'long'],
  detail: ['none', 'scar'],
};

describe('aparência', () => {
  it('dá a volta nas duas pontas', () => {
    expect(cycle(0, -1, 5)).toBe(4);
    expect(cycle(4, 1, 5)).toBe(0);
  });

  it('save antigo, sem aparência, fica com a de costume', () => {
    expect(repairLook(undefined, usual, limits)).toEqual(usual);
    expect(repairLook('x', usual, limits)).toEqual(usual);
  });

  it('guarda o que vale e troca só o que está estragado', () => {
    const saved = { ...usual, skin: 4, hair: 'long', eyes: 99, detail: 'asa', hat: false };
    expect(repairLook(saved, usual, limits)).toEqual({
      ...usual,
      skin: 4,
      hair: 'long',
      hat: false,
    });
  });
});
