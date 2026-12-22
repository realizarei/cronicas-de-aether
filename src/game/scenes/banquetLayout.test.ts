import { describe, expect, it } from 'vitest';
import { BANQUET, GUESTS } from '@/content/maps/banquet';
import { resolveBanquetCollision } from './banquetLayout';

const isFree = (x: number, y: number) => {
  const at = resolveBanquetCollision({ x, y });
  return Math.hypot(at.x - x, at.y - y) < 1;
};

describe('mesa sem fim', () => {
  it('deixa livres a entrada, os doces e quem conversa', () => {
    expect(isFree(BANQUET.spawn.x, BANQUET.spawn.y)).toBe(true);
    for (const { x, y } of BANQUET.treats) expect(isFree(x, y + 6)).toBe(true);
    for (const { x, talk } of GUESTS)
      if (talk) expect(isFree(x, BANQUET.floor.bottom - 6)).toBe(true);
  });

  it('tem espaço para se desviar entre as fileiras de rosquinhas', () => {
    for (const y of BANQUET.lanes) for (const x of [300, 480, 660]) expect(isFree(x, y)).toBe(true);
  });
});
