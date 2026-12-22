import { describe, expect, it } from 'vitest';
import { clampToUnit, directionFromVector } from './direction';

describe('directionFromVector', () => {
  it.each([
    [0, 1, 'down'],
    [1, 1, 'down-right'],
    [1, 0, 'right'],
    [1, -1, 'up-right'],
    [0, -1, 'up'],
    [-1, -1, 'up-left'],
    [-1, 0, 'left'],
    [-1, 1, 'down-left'],
  ])('(%i, %i) aponta para %s', (x, y, expected) => {
    expect(directionFromVector(x, y)).toBe(expected);
  });

  it('não tem direção quando está parado', () => {
    expect(directionFromVector(0, 0)).toBeNull();
  });
});

describe('clampToUnit', () => {
  it('deixa a diagonal com a mesma velocidade da reta', () => {
    const diagonal = clampToUnit(1, 1);
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
  });

  it('preserva movimentos parciais de um controle analógico', () => {
    expect(clampToUnit(0.5, 0)).toEqual({ x: 0.5, y: 0 });
  });
});
