import type { Point } from '../../core/movement/ellipse';
import type { Prop } from './types';

interface Grove {
  width: number;
  height: number;
  seed: number;
  /** Onde nenhuma árvore pode nascer. */
  isClear: (point: Point) => boolean;
  /** Escolhe a árvore a partir de um sorteio de 0 a 1. */
  pick: (roll: number) => string;
}

/** Mata fechada em fileiras desencontradas, sempre igual para a mesma semente. */
export function plantTrees({ width, height, seed, isClear, pick }: Grove): Prop[] {
  const trees: Prop[] = [];
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  for (let row = 0; row * 34 < height + 60; row++) {
    for (let column = 0; column * 38 < width + 30; column++) {
      const x = Math.round(column * 38 - 10 + (row % 2) * 19 + (random() - 0.5) * 12);
      const y = Math.round(row * 34 + 30 + (random() - 0.5) * 10);
      const kind = pick(random());
      if (!isClear({ x, y })) trees.push({ kind, x, y });
    }
  }
  return trees;
}
