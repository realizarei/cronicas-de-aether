import { describe, expect, it } from 'vitest';
import { computePixelScale, RESOLUTIONS } from './display';

describe('computePixelScale', () => {
  it('ocupa Full HD em exatamente 4x', () => {
    expect(computePixelScale(1920, 1080, 1)).toBe(4);
  });

  it('enche a janela quando o pixel exato deixaria uma borda grande', () => {
    expect(computePixelScale(1366, 768, 1) * 270).toBeCloseTo(768);
    expect(computePixelScale(1920, 950, 1) * 270).toBeCloseTo(950);
    expect(computePixelScale(1280, 800, 1) * 480).toBeCloseTo(1280);
  });

  it('nunca passa da tela, em nenhum tamanho', () => {
    const screens = [
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
      [1920, 1200],
      [2560, 1080],
      [2560, 1440],
      [3440, 1440],
      [3840, 2160],
      [820, 380],
    ] as const;
    for (const [width, height] of screens)
      for (const size of ['auto', 'full', ...RESOLUTIONS] as const) {
        const scale = computePixelScale(width, height, 1, size);
        expect(scale * 480).toBeLessThanOrEqual(width + 0.01);
        expect(scale * 270).toBeLessThanOrEqual(height + 0.01);
      }
  });

  it('respeita o tamanho escolhido quando ele cabe', () => {
    expect(computePixelScale(1920, 1080, 1, '1280x720') * 480).toBeCloseTo(1280);
    expect(computePixelScale(1536, 864, 1.25, '1280x720') * 1.25 * 480).toBeCloseTo(1280);
    expect(computePixelScale(1366, 768, 1, '1920x1080') * 270).toBeCloseTo(768);
  });

  it('desce para o inteiro anterior quando a janela não comporta a escala', () => {
    expect(computePixelScale(1920, 950, 1, 'exact')).toBe(3);
  });

  it('mantém pixels físicos inteiros com zoom do Windows em 125%', () => {
    expect(computePixelScale(1536, 864, 1.25) * 1.25).toBeCloseTo(4);
  });

  it('nunca fica menor que 1 pixel físico', () => {
    expect(computePixelScale(200, 100, 1, 'exact')).toBe(1);
  });
});
