import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { comboAt, MEMORY_MOVES } from './memoryMoves';

describe('os golpes que o Devorador lembra', () => {
  it('em poucas rodadas passa por todos os chefes', () => {
    const seen = new Set(
      [0, 1, 2, 3].flatMap((round) => comboAt(round).map(({ ghost }) => ghost.id)),
    );
    expect(seen.size).toBe(MEMORY_MOVES.length);
  });

  it('a sombra de cada chefe existe, com o quadro no tamanho certo', () => {
    for (const { ghost } of MEMORY_MOVES) {
      const path = `public/assets/${ghost.file}.png`;
      expect(existsSync(path), path).toBe(true);
      const file = readFileSync(path);
      const [width, height] = [file.readUInt32BE(16), file.readUInt32BE(20)];
      const [wide, tall] = ghost.frame;
      expect([width % wide, height % tall], ghost.id).toEqual([0, 0]);
      expect(ghost.pose).toBeLessThan((width / wide) * (height / tall));
    }
  });
});
