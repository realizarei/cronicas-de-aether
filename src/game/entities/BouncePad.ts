import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { addGlow } from '../effects/light';

/** Cogumelo que arremessa quem pisa. Só dispara de novo depois que o jogador sai de cima. */
export class BouncePad {
  readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private armed = false;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly spot: Point,
    texture: string,
    private readonly reach: number,
  ) {
    this.image = scene.add.image(spot.x, spot.y, texture).setDepth(2);
    this.glow = addGlow(scene, spot.x, spot.y, { radius: reach * 3, alpha: 0.35, depth: 3 });
    scene.tweens.add({
      targets: this.glow,
      alpha: 0.6,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** Diz se o jogador acabou de pisar. */
  steppedBy({ x, y }: Point): boolean {
    const inside = Math.hypot(x - this.spot.x, (y - this.spot.y) * 1.6) < this.reach;
    if (!inside) this.armed = true;
    if (!inside || !this.armed) return false;
    this.armed = false;
    return true;
  }

  squash(): void {
    playSound('bounce');
    this.image.setScale(1.25, 0.5);
    this.scene.tweens.add({
      targets: this.image,
      scaleX: 1,
      scaleY: 1,
      duration: 700,
      ease: 'Elastic.easeOut',
    });
  }

  /** Nasce do chão. */
  sprout(): void {
    this.image.setScale(0);
    this.scene.tweens.add({
      targets: this.image,
      scale: 1,
      duration: 1100,
      ease: 'Elastic.easeOut',
    });
  }
}
