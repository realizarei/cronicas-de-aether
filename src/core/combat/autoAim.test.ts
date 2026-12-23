import { describe, expect, it } from 'vitest';
import { nearestTarget } from './autoAim';

const at = (x: number, y: number, alive = true) => ({ center: { x, y }, alive });

describe('nearestTarget', () => {
  it('escolhe o mais próximo', () => {
    expect(nearestTarget({ x: 0, y: 0 }, [at(90, 0), at(0, 40), at(-60, 0)], 200)).toEqual({
      x: 0,
      y: 40,
    });
  });

  it('ignora quem caiu e quem está longe demais', () => {
    expect(nearestTarget({ x: 0, y: 0 }, [at(10, 0, false), at(300, 0)], 200)).toBeNull();
  });
});
