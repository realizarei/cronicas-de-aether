import { TRUNKS } from '@/content/maps/heartwood';
import type { Ellipse, Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';
import type { Act, Fight } from '../king/fight';
import type { Tree } from './Tree';
import type { Trunks } from './Trunks';

export const heartArt = (name: string) => `heartwood-${name}`;
export const EMBERS = [0xffe9a0, 0xffb84d, 0xf0703c, 0xb93a44];
export const BARK = [0xffffff, 0xe6efe6, 0xbfd3cc];

/** Onde se pisa em cada tronco. */
export const FLOORS: readonly Ellipse[] = TRUNKS.map((trunk) => inset(trunk, 11));

/** O que os atos da luta enxergam da cena. */
export interface Grove extends Fight {
  tree: Tree;
  trunks: Trunks;
  /** Tronco em que o jogador está. */
  heroTrunk: () => number;
  isVaulting: () => boolean;
  /** Joga o jogador para outro tronco. */
  throwTo: (trunk: number) => void;
}

export interface GroveAct extends Act {
  settle(deltaMs: number): void;
}

export function onFloor(trunk: number): Ellipse {
  const floor = FLOORS[trunk] ?? FLOORS[1];
  if (!floor) throw new Error('A luta precisa de troncos');
  return floor;
}

/** Ponto do tronco a partir do meio dele, em frações do tamanho. */
export function spotOn(trunk: number, u: number, v: number): Point {
  const { x, y, rx, ry } = onFloor(trunk);
  return { x: x + u * rx, y: y + v * ry };
}
