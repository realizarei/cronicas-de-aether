import { describe, expect, it } from 'vitest';
import { keepInsideRect, keepOutsideRect } from './rect';

const rect = { left: 10, top: 20, right: 50, bottom: 40 };

describe('keepInsideRect', () => {
  it('segura nas bordas', () => {
    expect(keepInsideRect({ x: 0, y: 90 }, rect)).toEqual({ x: 10, y: 40 });
    expect(keepInsideRect({ x: 30, y: 30 }, rect)).toEqual({ x: 30, y: 30 });
  });
});

describe('keepOutsideRect', () => {
  it('não mexe em quem está fora ou na borda', () => {
    expect(keepOutsideRect({ x: 10, y: 30 }, rect)).toEqual({ x: 10, y: 30 });
  });

  it('empurra para o lado mais próximo', () => {
    expect(keepOutsideRect({ x: 30, y: 38 }, rect)).toEqual({ x: 30, y: 40 });
    expect(keepOutsideRect({ x: 12, y: 30 }, rect)).toEqual({ x: 10, y: 30 });
  });
});
