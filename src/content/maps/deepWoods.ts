import type { Point } from '../../core/movement/ellipse';
import { plantTrees } from './plantTrees.ts';
import type { Prop } from './types';

/** Altura da copa: uma árvore ao sul de uma clareira não pode esconder o meio dela. */
const CROWN = [18, 36, 54, 72, 90, 106];
/** A moita é baixa, mas também recua um pouco da borda. */
const BUSH = 24;

interface Woods {
  width: number;
  height: number;
  seed: number;
  /** Onde se anda, com uma folga na borda. */
  isOpen: (point: Point) => boolean;
}

/** Mata fechada e escura: árvores grandes ao fundo e moita baixa onde a copa taparia o caminho. */
export function plantDeepWoods({ width, height, seed, isOpen }: Woods): Prop[] {
  const hides = ({ x, y }: Point) =>
    CROWN.some(
      (up) =>
        isOpen({ x, y: y - up }) ||
        isOpen({ x: x - 22, y: y - up }) ||
        isOpen({ x: x + 22, y: y - up }),
    );
  const trees = plantTrees({
    width,
    height: height + 60,
    seed,
    gap: { x: 60, y: 42 },
    isClear: (point) => isOpen(point) || hides(point),
    pick: (roll) =>
      roll < 0.32
        ? 'dark-pine'
        : roll < 0.62
          ? 'dark-oak'
          : roll < 0.8
            ? 'teal-oak'
            : roll < 0.9
              ? 'dead-tree'
              : 'dead-tree-b',
  });
  const bushes = plantTrees({
    width,
    height: height + 20,
    seed: seed + 5,
    gap: { x: 44, y: 24 },
    isClear: (point) => isOpen(point) || isOpen({ x: point.x, y: point.y - BUSH }) || !hides(point),
    pick: () => 'thicket',
  });
  return [...trees, ...bushes];
}
