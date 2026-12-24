import { describe, expect, it } from 'vitest';
import { ERASER } from '@/content/eraser';
import { COLUMNS, cellCenter, ErasedFloor, ROWS } from './floor';

describe('o chão que a Borracha apaga', () => {
  it('apaga, escreve de volta e devolve sozinho depois de um tempo', () => {
    const floor = new ErasedFloor();
    const point = cellCenter(20);
    floor.erase(point, 4);
    expect(floor.isGone(point)).toBe(true);
    expect(floor.mend(point, 40)).toBe(1);
    floor.erase(point, 4);
    floor.update(ERASER.floor.backMs);
    expect(floor.isGone(point)).toBe(false);
  });

  it('nunca tira o chão todo, e sempre acha onde ficar', () => {
    const floor = new ErasedFloor();
    floor.erase(cellCenter(0), 2000);
    expect(floor.size).toBe(Math.floor(COLUMNS * ROWS * ERASER.floor.most));
    expect(floor.isGone(floor.nearest(cellCenter(0)))).toBe(false);
  });
});
