import type * as Phaser from 'phaser';
import type { LastingEffect, SkillEffect } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { BURST_MS, BURST_RADIUS, playBurst, SQUASH } from './combatEffects';
import type { Shots } from './Shots';
import type { Target } from './target';

/** Alcance máximo das habilidades lançadas no cursor. */
const CAST_RANGE = 170;

export interface StrikeOptions {
  damage: number;
  knockback: number;
  stun?: number;
}

export interface CastContext {
  scene: Phaser.Scene;
  shots: Shots;
  /** Pé do jogador. */
  feet: () => Point;
  /** De onde saem os projéteis. */
  hand: Point;
  aim: Point;
  angle: number;
  targets: () => readonly Target[];
  strike: (target: Target, from: Point, options: StrikeOptions) => void;
  heal: (share: number) => void;
  /** Começa um efeito que dura. */
  last?: (effect: LastingEffect) => void;
}

/** Executa um efeito da habilidade. */
export function castEffect(effect: SkillEffect, context: CastContext): void {
  switch (effect.kind) {
    case 'heal':
      context.heal(effect.share);
      break;
    case 'volley':
      castVolley(effect, context);
      break;
    case 'burst':
      castBurst(effect, context);
      break;
    default:
      context.last?.(effect);
  }
}

function castVolley(
  { shot, count, spread, damage }: Extract<SkillEffect, { kind: 'volley' }>,
  { shots, hand, angle, targets, strike }: CastContext,
): void {
  const total = (spread * Math.PI) / 180;
  // Na volta completa o último cairia em cima do primeiro.
  const gap = total / (spread >= 360 ? count : count - 1);
  // De perto, uma roda de tiros nasce em cima do alvo, e até os de costas acertariam.
  const most = spread >= 180 ? Math.ceil(count / 3) : count;
  const taken = new Map<Target, number>();
  for (let i = 0; i < count; i++) {
    const direction = angle - total / 2 + gap * i;
    shots.fire(shot, hand, direction, targets, (target, from) => {
      const before = taken.get(target) ?? 0;
      if (before >= most) return;
      taken.set(target, before + 1);
      strike(target, from, { damage, knockback: 70 });
    });
  }
}

function castBurst(
  effect: Extract<SkillEffect, { kind: 'burst' }>,
  { scene, feet, aim, targets, strike }: CastContext,
): void {
  const origin = feet();
  const center = effect.at === 'self' ? origin : withinRange(origin, aim);
  playBurst(scene, effect.look, center);
  scene.cameras.main.shake(140, 0.004);

  const { hits = 1, damage, knockback = 0, pull = false, stun } = effect;
  const wave = () => {
    for (const target of targets()) {
      const { x, y } = target.center;
      // O corpo fica acima do chão, então a comparação desce até o pé.
      const dy = (y + target.radius - center.y) / SQUASH;
      if (!target.alive || Math.hypot(x - center.x, dy) > BURST_RADIUS + target.radius) continue;
      const from = pull ? { x: 2 * x - center.x, y: 2 * y - center.y } : center;
      strike(target, from, { damage, knockback, stun });
    }
  };
  const first = 110;
  const gap = (BURST_MS - first * 2) / hits;
  for (let i = 0; i < hits; i++) scene.time.delayedCall(first + gap * i, wave);
}

function withinRange(from: Point, to: Point): Point {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const share = Math.min(1, CAST_RANGE / Math.max(1, distance));
  return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
}
