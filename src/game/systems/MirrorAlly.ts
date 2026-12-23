import type * as Phaser from 'phaser';
import { sureTargets } from '@/core/combat/autoAim';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSlash, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addPulse } from '../effects/light';
import { Hero } from '../entities/Hero';
import { playerBody } from '../entities/heroBody';

export const ALLY = { lastsMs: 8000, cooldownMs: 40000, everyMs: 430, damage: 1.15 } as const;
const ICE = [0xffffff, 0xb4ecfa, 0x74c4ea];
const PACE = 250;
const REACH = 34;

/** O reflexo do jogador, fora do espelho. */
export class MirrorAlly {
  private readonly body: Hero;
  private left: number = ALLY.lastsMs;
  private strikeIn = 300;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Point,
    private readonly targets: () => readonly Target[],
    private readonly strike: (target: Target, from: Point) => void,
  ) {
    this.body = new Hero(scene, hero.x - 26, hero.y + 2);
    this.body.wearBody(playerBody(scene));
    this.body.setTint(0x8fd8ff).setAlpha(0.8);
    playSound('shimmer');
    this.burst();
  }

  /** Devolve falso quando ele volta para o espelho. */
  update(deltaMs: number): boolean {
    this.left -= deltaMs;
    this.strikeIn -= deltaMs;
    const { body } = this;
    if (this.left <= 0) {
      this.burst();
      body.destroy();
      return false;
    }
    const far = ({ center }: Target) => Math.hypot(center.x - body.x, center.y + 13 - body.y);
    const foe = sureTargets(this.targets())
      .filter(({ alive }) => alive)
      .sort((a, b) => far(a) - far(b))[0];
    const to = foe
      ? { x: foe.center.x, y: foe.center.y + 13 }
      : { x: this.hero.x - 26, y: this.hero.y + 2 };
    const [dx, dy] = [to.x - body.x, to.y - body.y];
    const gap = Math.hypot(dx, dy);
    const stop = foe ? foe.radius + REACH * 0.6 : 6;
    if (gap > stop) {
      body.speedFactor = PACE / 78;
      body.move(dx / gap, dy / gap, Math.min(deltaMs, ((gap - stop) / PACE) * 1000));
    }
    body.setDepth(body.y);
    if (!foe || gap > foe.radius + REACH || this.strikeIn > 0) return true;
    this.strikeIn = ALLY.everyMs;
    body.strike(directionFromVector(dx, dy) ?? 'down', 260);
    const from = { x: body.x, y: body.y - 13 };
    playSlash(this.scene, 'assassino', from, Math.atan2(dy, dx), body.y + 1);
    this.strike(foe, from);
    return true;
  }

  private burst(): void {
    const { x, y } = this.body;
    playSparks(this.scene, { x, y: y - 14 }, ICE, 34, y + 20);
    addPulse(this.scene, x, y - 14, { radius: 60, depth: y + 20, color: 0x74c4ea });
  }
}
