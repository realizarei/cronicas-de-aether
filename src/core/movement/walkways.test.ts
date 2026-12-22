import { describe, expect, it } from 'vitest';
import { keepOnWalkways } from './walkways';

const platforms = [
  { x: 0, y: 0, rx: 50, ry: 30 },
  { x: 200, y: 0, rx: 50, ry: 30 },
];
const bridges = [{ from: { x: 40, y: 0 }, to: { x: 160, y: 0 }, half: 10 }];

describe('keepOnWalkways', () => {
  it('deixa andar nas plataformas e na ponte', () => {
    for (const point of [
      { x: 10, y: 5 },
      { x: 100, y: 8 },
      { x: 220, y: -10 },
    ])
      expect(keepOnWalkways(point, platforms, bridges)).toBe(point);
  });

  it('segura na beira da ponte e da plataforma', () => {
    expect(keepOnWalkways({ x: 100, y: 14 }, platforms, bridges)).toEqual({ x: 100, y: 10 });
    expect(keepOnWalkways({ x: 0, y: 40 }, platforms, bridges)).toEqual({ x: 0, y: 30 });
  });
});
