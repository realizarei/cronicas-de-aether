import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';

/** A coroa: balança com atraso na cabeça de quem usa e voa quando muda de dono. */
export class Crown {
  readonly image: Phaser.GameObjects.Image;
  flying = false;
  private lag = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    texture: string,
    { x, y }: Point,
  ) {
    this.image = scene.add.image(x, y, texture).setOrigin(0.5, 1);
  }

  /** Apoia a coroa no ponto. Ela demora um pouco para acompanhar a altura. */
  rest({ x, y }: Point, depth: number, deltaMs = 16): void {
    if (this.flying) return;
    this.lag += (y - this.lag) * Math.min(1, deltaMs / 70);
    if (Math.abs(this.lag - y) > 14) this.lag = y - Math.sign(y - this.lag) * 14;
    // Nunca afunda na cabeça.
    this.image.setPosition(Math.round(x), Math.round(Math.min(this.lag, y))).setDepth(depth);
    this.image.setAngle(Math.round(Math.sin(this.scene.time.now / 260) * 3));
  }

  /** Voa em arco, girando, até o ponto. */
  fly(to: () => Point, ms: number, onLand: () => void): void {
    this.flying = true;
    const { x, y } = this.image;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        const end = to();
        const height = Math.sin(t * Math.PI) * 70;
        this.image
          .setPosition(Math.round(x + (end.x - x) * t), Math.round(y + (end.y - y) * t - height))
          .setAngle(t * 720)
          .setDepth(Number.MAX_SAFE_INTEGER - 1);
      },
      onComplete: () => {
        this.flying = false;
        this.lag = to().y;
        this.image.setAngle(0);
        onLand();
      },
    });
  }

  destroy(): void {
    this.image.destroy();
  }
}
