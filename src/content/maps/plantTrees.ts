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
  /** Distância entre árvores, para copas maiores. */
  gap?: { x: number; y: number };
}

const USUAL_GAP = { x: 38, y: 34 };

/** Mata fechada em fileiras desencontradas, sempre igual para a mesma semente. */
export function plantTrees({ width, height, seed, isClear, pick, gap = USUAL_GAP }: Grove): Prop[] {
  const trees: Prop[] = [];
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  for (let row = 0; row * gap.y < height + 60; row++) {
    for (let column = 0; column * gap.x < width + 30; column++) {
      const x = Math.round(column * gap.x - 10 + (row % 2) * (gap.x / 2) + (random() - 0.5) * 12);
      const y = Math.round(row * gap.y + 30 + (random() - 0.5) * 10);
      const kind = pick(random());
      if (!isClear({ x, y })) trees.push({ kind, x, y });
    }
  }
  return trees;
}
