import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import type { Hero } from '../entities/Hero';

export const GOO_COLORS = [0xf0ffc4, 0xb4ee7a, 0x79d36a, 0x46a45c];
export const KING_ART = {
  king: 'king-body',
  crown: 'king-crown',
  smallCrown: 'king-crown-small',
  little: 'king-little',
  belly: 'king-belly',
  heart: 'king-heart',
  star: 'king-star-piece',
};

/** O que os atos da luta enxergam da cena. */
export interface Fight {
  scene: Phaser.Scene;
  hero: Hero;
  /** O jogador como alvo dos golpes. */
  target: Target;
  shots: Shots;
  /** Tira vida do Rei sem passar do limite do ato. Devolve verdadeiro ao chegar nele. */
  wound: (damage: number, limit: number) => boolean;
}

/** Um ato da luta. */
export interface Act {
  targets(): readonly Target[];
  update(deltaMs: number): void;
  destroy(): void;
}

export function showDamage(
  { scene }: Fight,
  { damage, critical }: Hit,
  x: number,
  y: number,
  depth: number,
): void {
  const color = critical ? '#ffd34d' : '#ffffff';
  floatText(scene, { x: x + (Math.random() - 0.5) * 22, y }, `${damage}`, color, critical);
  playSparks(scene, { x, y: y + 14 }, GOO_COLORS, critical ? 16 : 9, depth);
}
