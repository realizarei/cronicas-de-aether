import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';

const [GOLD, INK] = [0xffd34d, 0x100c20];
const REACH = 36;
const UP = -Math.PI / 2;

/** A setinha do guia quando ele não está. Treme, procura e apaga. */
export class LoneArrow {
  private readonly art: Phaser.GameObjects.Graphics;
  private angle = UP;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly around: Point,
  ) {
    this.art = scene.add.graphics().setDepth(5600).setAlpha(0);
  }

  /** Aponta tremendo. Chame a cada quadro. */
  tremble(to: Point): void {
    const { x, y } = this.around;
    this.angle = Math.atan2(to.y - y, to.x - x) + (Math.random() - 0.5) * 0.5;
    this.art.setAlpha(1);
    this.draw((Math.random() - 0.5) * 3);
  }

  /** Gira, procura em todo lugar, aponta para o céu e apaga. */
  async search(): Promise<void> {
    this.art.setAlpha(1);
    const from = this.angle;
    await this.turn(from, from + Math.PI * 6, 1500, 'Cubic.easeOut');
    await this.turn(this.angle, this.angle - 1.9, 700, 'Sine.easeInOut');
    await this.turn(this.angle, this.angle + 2.6, 800, 'Sine.easeInOut');
    await this.turn(this.angle, UP, 900, 'Back.easeOut');
    await this.fade(0, 1900);
  }

  /** Acende por um segundo, sozinha. */
  async glimmer(): Promise<void> {
    this.angle = UP;
    this.draw(0);
    await this.fade(1, 250);
    await new Promise<void>((resolve) => this.scene.time.delayedCall(900, resolve));
    await this.fade(0, 500);
  }

  private turn(from: number, to: number, duration: number, ease: string): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from,
        to,
        duration,
        ease,
        onUpdate: (tween) => {
          this.angle = tween.getValue() ?? to;
          this.draw(0);
        },
        onComplete: () => resolve(),
      });
    });
  }

  private fade(alpha: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this.art,
        alpha,
        duration,
        onComplete: () => resolve(),
      });
    });
  }

  private draw(shake: number): void {
    const from = { x: this.around.x + shake, y: this.around.y - 13 };
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    const at = (along: number, side: number) => ({
      x: Math.round(from.x + cos * along - sin * side),
      y: Math.round(from.y + sin * along + cos * side),
    });
    this.art.clear();
    for (const [color, grow] of [
      [INK, 2],
      [GOLD, 0],
    ] as const) {
      const [tip, left, right] = [
        at(REACH + 7 + grow, 0),
        at(REACH - grow, -5 - grow),
        at(REACH - grow, 5 + grow),
      ];
      this.art.fillStyle(color, 1).fillTriangle(tip.x, tip.y, left.x, left.y, right.x, right.y);
    }
  }

  destroy(): void {
    this.art.destroy();
  }
}
