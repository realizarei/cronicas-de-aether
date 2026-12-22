import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';

/** Algo que o jogador pode acertar. */
export interface Target {
  /** Meio do corpo, que é onde os golpes encostam. */
  readonly center: Point;
  readonly radius: number;
  readonly alive: boolean;
  hurt(hit: Hit): void;
}
