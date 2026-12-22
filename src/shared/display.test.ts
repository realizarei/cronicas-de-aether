import { describe, expect, it } from 'vitest';
import { computePixelScale } from './display';

describe('computePixelScale', () => {
  it('ocupa Full HD em exatamente 4x', () => {
    expect(computePixelScale(1920, 1080, 1)).toBe(4);
  });

  it('desce para o inteiro anterior quando a janela não comporta a escala', () => {
    expect(computePixelScale(1920, 950, 1)).toBe(3);
  });

  it('mantém pixels físicos inteiros com zoom do Windows em 125%', () => {
    expect(computePixelScale(1536, 864, 1.25) * 1.25).toBeCloseTo(4);
  });

  it('nunca fica menor que 1 pixel físico', () => {
    expect(computePixelScale(200, 100, 1)).toBe(1);
  });
});
