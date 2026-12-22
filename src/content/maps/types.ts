import type { Ellipse, Point } from '../../core/movement/ellipse';

/** Coisa do cenário apoiada no chão no ponto (x, y). O desenho tem o mesmo nome nos assets do mapa. */
export interface Prop extends Point {
  kind: string;
}

export interface Path {
  width: number;
  points: readonly [number, number][];
}

/** O que o pintor do chão precisa saber de um mapa. */
export interface GroundPlan {
  width: number;
  height: number;
  plaza?: Ellipse;
  pond?: Ellipse;
}
