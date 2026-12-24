import type * as Phaser from 'phaser';
import { NIGHTMARE } from '@/content/nightmare';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { DREAM_COLORS, dreamArt } from './art';

const HITS = 2;

/** Mão que rasteja até a fonte. Dois golpes a desfazem. */
export class Hand implements Target {
  readonly radius = 13;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private hits = 0;
  private time = 0;
  private isGone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    from: Point,
    private readonly goal: Point,
  ) {
    this.sprite = scene.add.sprite(from.x, from.y, dreamArt('hand'), 0).setOrigin(0.5, 1);
  }

  get center(): Point {
    return { x: this.sprite.x, y: this.sprite.y - 18 };
  }

  get alive(): boolean {
    return !this.isGone;
  }

  hurt({ damage }: Hit): void {
    if (this.isGone || !damage) return;
    this.hits += 1;
    flash(this.sprite, 0xffffff, 60);
    floatText(this.scene, this.center, `${this.hits}/${HITS}`, '#f7c8e0');
    if (this.hits >= HITS) this.remove();
  }

  remove(): void {
    if (this.isGone) return;
    this.isGone = true;
    playSparks(this.scene, this.center, DREAM_COLORS, 14, this.sprite.y + 4);
    this.sprite.destroy();
  }

  /** Anda. Devolve verdadeiro quando chegou à fonte. */
  update(deltaMs: number): boolean {
    if (this.isGone) return false;
    this.time += deltaMs;
    const { sprite, goal } = this;
    const [dx, dy] = [goal.x - sprite.x, goal.y - sprite.y];
    const far = Math.hypot(dx, dy);
    if (far < 26) {
      this.remove();
      return true;
    }
    const step = (NIGHTMARE.hands.speed * deltaMs) / 1000;
    sprite.x += (dx / far) * step;
    sprite.y += (dy / far) * step;
    sprite.setFrame(Math.floor(this.time / 260) % 2).setDepth(sprite.y);
    return false;
  }
}
