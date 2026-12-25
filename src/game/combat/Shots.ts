import type * as Phaser from 'phaser';
import { sureTargets } from '@/core/combat/autoAim';
import { angleBetween } from '@/core/combat/damage';
import type { Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { createShotSprite, turnShotSprite } from './combatEffects';
import type { Target } from './target';

const HOMING_SIGHT = 110;
/** Quanto um projétil teleguiado vira, em radianos por segundo. */
const HOMING_TURN = 5;
/** Altura do voo acima do chão. */
const FLIGHT = 12;

interface Flying {
  shot: Shot;
  sprite: Phaser.GameObjects.Sprite;
  angle: number;
  travelled: number;
  targets: () => readonly Target[];
  onHit: (target: Target, from: Point) => void;
  struck: Set<Target>;
  /** Já apagado. Um acerto pode limpar todos os tiros no meio da conta. */
  isGone: boolean;
}

/** Projéteis no ar, do jogador e dos inimigos. */
export class Shots {
  private flying: Flying[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    /** Diz se há algo sólido naquele ponto do chão. */
    private readonly isBlocked: (point: Point) => boolean,
  ) {}

  /** Onde está cada tiro no ar. */
  get points(): readonly Point[] {
    return this.flying.map(({ sprite }) => sprite);
  }

  fire(
    shot: Shot,
    from: Point,
    angle: number,
    targets: () => readonly Target[],
    onHit: (target: Target, from: Point) => void,
    size = 1,
  ): void {
    const sprite = createShotSprite(this.scene, shot.look, from, angle);
    sprite.setDepth(from.y + FLIGHT).setScale(size);
    const struck = new Set<Target>();
    this.flying.push({ shot, sprite, angle, travelled: 0, targets, onHit, struck, isGone: false });
  }

  update(deltaMs: number): void {
    const before = [...this.flying];
    const left = before.filter((flying) => {
      if (flying.isGone) return false;
      const isFlying = this.advance(flying, deltaMs / 1000);
      if (flying.isGone) return false;
      if (!isFlying) this.vanish(flying);
      return isFlying;
    });
    // O acerto também pode ter soltado tiros novos, que ficam.
    const added = this.flying.filter((flying) => !before.includes(flying));
    this.flying = [...left.filter(({ isGone }) => !isGone), ...added];
  }

  clear(): void {
    for (const flying of this.flying) this.vanish(flying);
    this.flying = [];
  }

  /** Devolve falso quando o projétil termina. */
  private advance(flying: Flying, seconds: number): boolean {
    const { shot, sprite } = flying;
    if (shot.homing) this.steer(flying, seconds);
    const step = shot.speed * seconds;
    sprite.x += Math.cos(flying.angle) * step;
    sprite.y += Math.sin(flying.angle) * step;
    sprite.setDepth(sprite.y + FLIGHT);
    flying.travelled += step;

    for (const target of flying.targets()) {
      if (!target.alive || flying.struck.has(target)) continue;
      const { x, y } = target.center;
      if (Math.hypot(x - sprite.x, y - sprite.y) > shot.radius + target.radius) continue;
      flying.struck.add(target);
      // Empurra no sentido do voo, mesmo quando o acerto é de raspão.
      flying.onHit(target, {
        x: x - Math.cos(flying.angle) * 10,
        y: y - Math.sin(flying.angle) * 10,
      });
      if (!shot.pierce) return false;
    }
    return flying.travelled < shot.range && !this.isBlocked({ x: sprite.x, y: sprite.y + FLIGHT });
  }

  private steer(flying: Flying, seconds: number): void {
    const { sprite } = flying;
    let nearest: Point | undefined;
    let shortest = HOMING_SIGHT;
    for (const target of sureTargets(flying.targets())) {
      if (!target.alive || flying.struck.has(target)) continue;
      const distance = Math.hypot(target.center.x - sprite.x, target.center.y - sprite.y);
      if (distance >= shortest) continue;
      nearest = target.center;
      shortest = distance;
    }
    if (!nearest) return;
    const wanted = Math.atan2(nearest.y - sprite.y, nearest.x - sprite.x);
    const limit = HOMING_TURN * seconds;
    flying.angle += Math.max(-limit, Math.min(limit, angleBetween(wanted, flying.angle)));
    turnShotSprite(sprite, flying.shot.look, flying.angle);
  }

  private vanish(flying: Flying): void {
    if (flying.isGone) return;
    flying.isGone = true;
    const { sprite } = flying;
    this.scene.tweens.add({
      targets: sprite,
      alpha: 0,
      scale: 0.4,
      duration: 90,
      onComplete: () => sprite.destroy(),
    });
  }
}
