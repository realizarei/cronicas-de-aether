import { describe, expect, it } from 'vitest';
import { keepInside, keepInsideAny, keepOutside } from './ellipse';

const area = { x: 100, y: 50, rx: 40, ry: 20 };

describe('keepInside', () => {
  it('não mexe em quem está dentro', () => {
    expect(keepInside({ x: 110, y: 55 }, area)).toEqual({ x: 110, y: 55 });
  });

  it('segura na borda quem tenta sair', () => {
    expect(keepInside({ x: 200, y: 50 }, area)).toEqual({ x: 140, y: 50 });
  });
});

describe('keepInsideAny', () => {
  const areas = [area, { x: 170, y: 50, rx: 40, ry: 20 }];

  it('deixa passar de uma área para a outra', () => {
    expect(keepInsideAny({ x: 136, y: 50 }, areas)).toEqual({ x: 136, y: 50 });
  });

  it('volta para a área mais próxima', () => {
    expect(keepInsideAny({ x: 230, y: 50 }, areas)).toEqual({ x: 210, y: 50 });
  });
});

describe('keepOutside', () => {
  it('não mexe em quem está fora', () => {
    expect(keepOutside({ x: 150, y: 50 }, area)).toEqual({ x: 150, y: 50 });
  });

  it('empurra para a borda mais próxima da direção de entrada', () => {
    expect(keepOutside({ x: 100, y: 60 }, area)).toEqual({ x: 100, y: 70 });
  });

  it('tem saída mesmo no centro exato', () => {
    expect(keepOutside({ x: 100, y: 50 }, area)).toEqual({ x: 100, y: 70 });
  });
});
