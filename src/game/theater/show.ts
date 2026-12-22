import type * as Phaser from 'phaser';
import { THEATER } from '@/content/maps/theater';
import type { Hit, Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Act, Fight } from '../king/fight';
import type { HeroController } from '../systems/HeroController';

/** O que os atos do teatro enxergam da cena. */
export interface Show extends Fight {
  target: HeroController;
}

/** Ato da peça. `settle` roda também com o jogo parado, para nada congelar no ar. */
export interface ShowAct extends Act {
  settle(deltaMs: number): void;
}

/** Até onde se pisa no palco. */
export const STAGE = inset(THEATER.stage, 10);
export const NEEDLE: Shot = { look: 'agulha', speed: 150, range: 340, radius: 5 };
export const THREAD = 0xff9fb4;
export const THREAD_DARK = 0xb0335f;

export function showHit(
  { scene }: Show,
  { damage, critical }: Hit,
  { x, y }: Point,
  colors: number[],
  depth: number,
): void {
  const at = { x: x + (Math.random() - 0.5) * 22, y: y - 26 };
  floatText(scene, at, `${damage}`, critical ? '#ffd34d' : '#ffffff', critical);
  playSparks(scene, { x, y }, colors, critical ? 16 : 9, depth);
}

/** Leque de agulhas na direção do jogador. */
export function throwNeedles(
  { shots, target }: Show,
  from: Point,
  { count, gap, damage, shift = 0 }: { count: number; gap: number; damage: number; shift?: number },
): void {
  const aim = Math.atan2(target.center.y - from.y, target.center.x - from.x) + shift;
  for (let i = 0; i < count; i++)
    shots.fire(
      NEEDLE,
      from,
      aim + (i - (count - 1) / 2) * gap,
      () => [target],
      (hero, origin) => hero.hurt({ damage, critical: false, from: origin, knockback: 80 }),
    );
}

/** Fio que pende em curva entre dois pontos. `slack` é o quanto ele cede. */
export function drawThread(
  graphics: Phaser.GameObjects.Graphics,
  from: Point,
  to: Point,
  slack: number,
  color = THREAD,
  alpha = 0.9,
): void {
  graphics.lineStyle(1, color, alpha).beginPath().moveTo(from.x, from.y);
  for (let i = 1; i <= 8; i++) {
    const k = i / 8;
    graphics.lineTo(
      from.x + (to.x - from.x) * k + Math.sin(k * Math.PI) * slack * 0.4,
      from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * slack,
    );
  }
  graphics.strokePath();
}
