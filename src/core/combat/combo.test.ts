import { describe, expect, it } from 'vitest';
import { COMBO, nextBlow } from './combo';

describe('combo', () => {
  it('conta até três e recomeça', () => {
    expect([nextBlow(0, 0), nextBlow(1, 100), nextBlow(2, 100), nextBlow(3, 100)]).toEqual([
      1, 2, 3, 1,
    ]);
  });

  it('esquece quando o jogador para', () => {
    expect(nextBlow(2, COMBO.forgetMs + 1)).toBe(1);
  });
});
