import { describe, expect, it } from 'vitest';
import { bounceInside } from './bounce';

const area = { left: 0, right: 100, top: 0, bottom: 50 };

describe('quicar na borda', () => {
  it('volta só no eixo em que bateu', () => {
    expect(bounceInside({ x: 100, y: 20 }, { x: 1, y: 0.5 }, area)).toEqual({
      heading: { x: -1, y: 0.5 },
      hit: true,
    });
  });

  it('não prende quem já está saindo da borda', () => {
    const heading = { x: 1, y: 0 };
    expect(bounceInside({ x: 0, y: 20 }, heading, area)).toEqual({ heading, hit: false });
  });
});
