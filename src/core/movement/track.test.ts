import { describe, expect, it } from 'vitest';
import { pointAlong, smoothTrack } from './track';

const corners = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 300 },
];

describe('trilho', () => {
  it('começa e termina nas paradas', () => {
    const line = smoothTrack(corners);
    expect(pointAlong(line, 0)).toEqual(corners[0]);
    expect(pointAlong(line, 1).x).toBeCloseTo(100);
    expect(pointAlong(line, 1).y).toBeCloseTo(300);
  });

  it('anda sempre no mesmo passo', () => {
    expect(pointAlong(corners, 0.25)).toEqual({ x: 100, y: 0 });
    expect(pointAlong(corners, 0.5)).toEqual({ x: 100, y: 100 });
  });
});
