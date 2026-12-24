import { SAND } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';

/** De que lado da vitrine está o ponto de luz. */
export type Side = 'up' | 'down' | 'left' | 'right';
export const SIDES: readonly Side[] = ['down', 'left', 'right', 'up'];

const FACING: Record<Side, number> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

/** O herói está do lado certo? `from` é o pé dele e `foot` é o pé da vitrine. */
export function isOnSide(from: Point, foot: Point, side: Side): boolean {
  const angle = Math.atan2(from.y - foot.y, from.x - foot.x);
  const gap = Math.abs(Math.atan2(Math.sin(angle - FACING[side]), Math.cos(angle - FACING[side])));
  return gap <= (40 * Math.PI) / 180;
}

export interface SandState {
  sand: number;
  hits: number;
  side: Side;
  /** Há quanto tempo o ponto ainda fica apagado. */
  dim: number;
}

/** O que um golpe faz: acerta, racha a outra ou nem conta. */
export function judgeBlow(state: SandState, onSide: boolean): 'good' | 'cracks' | 'ignored' {
  if (state.dim > SAND.dimMs - SAND.graceMs) return 'ignored';
  return state.dim <= 0 && onSide ? 'good' : 'cracks';
}

export const nextSide = (side: Side, random: () => number = Math.random): Side => {
  const others = SIDES.filter((other) => other !== side);
  return others[Math.floor(random() * others.length)] ?? 'down';
};
