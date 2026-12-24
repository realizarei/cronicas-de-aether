import { describe, expect, it } from 'vitest';
import { isSpent, isTurning, other, weakest, wounded } from './balance';

const full = { lira: 1000, dorso: 1000 };

describe('os dois generais', () => {
  it('a virada vem quando um deles fica para trás', () => {
    expect(isTurning(full, 1000)).toBe(false);
    expect(isTurning({ lira: 1000, dorso: 660 }, 1000)).toBe(true);
    expect(isTurning({ lira: 600, dorso: 640 }, 1000)).toBe(true);
  });

  it('os exércitos só entram com os dois cansados', () => {
    expect(isSpent({ lira: 100, dorso: 700 }, 1000)).toBe(false);
    expect(isSpent({ lira: 250, dorso: 300 }, 1000)).toBe(true);
  });

  it('sabe quem está pior, e o golpe do herói nunca derruba ninguém', () => {
    const pair = wounded(full, 'lira', 5000, { floor: 40 });
    expect(pair).toEqual({ lira: 40, dorso: 1000 });
    expect(weakest(pair)).toBe('lira');
    expect(other(weakest(pair))).toBe('dorso');
    expect(wounded(pair, 'lira', 500).lira).toBe(0);
  });
});
