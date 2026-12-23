import { describe, expect, it } from 'vitest';
import { items, itemText } from './items';
import { LOSSES } from './losses';

describe('o que a tecla leva', () => {
  it('leva uma coisa a cada uso, sem pular nenhum', () => {
    expect(LOSSES.map(({ uses }) => uses)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('muda a descrição do bolo no segundo uso', () => {
    const cake = items.find(({ id }) => id === 'bolo');
    if (!cake) throw new Error('Falta o bolo');
    expect(itemText(cake, 1)).toBe(cake.text);
    expect(itemText(cake, 2)).toBe('Comida.');
  });
});
