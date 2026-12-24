import { describe, expect, it } from 'vitest';
import { frameBoss } from './frameBoss';

describe('frameBoss', () => {
  it('olha para o meio do caminho entre os dois', () => {
    expect(frameBoss({ x: 100, y: 200 }, { x: 160, y: 190 }, 100)).toEqual({ x: 130, y: 145 });
  });

  it('nunca tira o herói da tela, por mais longe que o chefe esteja', () => {
    for (const boss of [
      { x: 2000, y: 2000 },
      { x: -2000, y: -2000 },
    ]) {
      const { x, y } = frameBoss({ x: 0, y: 0 }, boss, 140);
      expect(Math.abs(x)).toBeLessThan(200);
      expect(y).toBeGreaterThan(-105);
      expect(y).toBeLessThan(100);
    }
  });
});
