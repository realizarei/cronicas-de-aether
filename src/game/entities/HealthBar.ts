import type * as Phaser from 'phaser';

const WIDTH = 18;

/** Barrinha de vida em cima de um inimigo ferido. */
export class HealthBar {
  private readonly back: Phaser.GameObjects.Rectangle;
  private readonly fill: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    this.back = scene.add.rectangle(0, 0, WIDTH + 2, 4, 0x1a1033).setVisible(false);
    this.fill = scene.add.rectangle(0, 0, WIDTH, 2, 0xff6a6a).setOrigin(0, 0.5).setVisible(false);
  }

  /** `share` é a parte da vida que resta. Cheio ou vazio, a barra não aparece. */
  show(x: number, y: number, share: number, depth: number): void {
    if (!this.back.active) return;
    const visible = share > 0 && share < 1;
    this.back.setPosition(x, y).setDepth(depth).setVisible(visible);
    this.fill
      .setPosition(x - WIDTH / 2, y)
      .setDepth(depth + 1)
      .setVisible(visible)
      .setSize(Math.max(1, Math.round(share * WIDTH)), 2);
  }

  destroy(): void {
    this.back.destroy();
    this.fill.destroy();
  }
}
