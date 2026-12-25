import { describe, expect, it } from 'vitest';
import { blowShare, bossMight } from './bossWeight';

describe('o peso dos chefes', () => {
  it('quem chega no nível da história luta com os números escritos', () => {
    expect(blowShare(30, 30)).toBe(1);
    expect(bossMight(30, 30)).toBe(1);
  });

  it('quem chega fraco não é castigado', () => {
    expect(blowShare(10, 30)).toBe(1);
    expect(bossMight(10, 30)).toBe(1);
  });

  it('subir de nível ainda deixa o herói mais forte', () => {
    const real = (level: number) => (19 + 2 * level) * blowShare(level, 30);
    expect(real(50)).toBeGreaterThan(real(30));
    expect(real(90)).toBeGreaterThan(real(50));
    expect(real(50) / real(30)).toBeLessThan(1.15);
  });

  it('o golpe que já é parte da vida não cresce duas vezes', () => {
    expect(bossMight(90, 40, 1.1, true)).toBe(1.1);
    expect(bossMight(90, 40, 1.1)).toBeGreaterThan(1.4);
  });
});
