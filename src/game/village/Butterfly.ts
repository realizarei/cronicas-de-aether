import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';

const COLORS = [0xffffff, 0xffc861, 0xff9fc4, 0x9fdcf5];

/** Borboleta de dois pixels por asa, dando voltas em cima de um canteiro. */
export class Butterfly {
  private readonly wings: Phaser.GameObjects.Rectangle[];
  private readonly phase = Math.random() * 100;

  constructor(
    scene: Phaser.Scene,
    private readonly home: Point,
    index: number,
  ) {
    const color = COLORS[index % COLORS.length];
    this.wings = [0, 1].map(() => scene.add.rectangle(home.x, home.y, 3, 4, color));
  }

  update(now: number): void {
    const t = now / 1000 + this.phase;
    const x = Math.round(this.home.x + Math.sin(t * 0.7) * 26 + Math.sin(t * 1.9) * 9);
    const y = Math.round(this.home.y - 16 + Math.sin(t * 1.1) * 10 + Math.sin(t * 4.3) * 3);
    const open = Math.floor(now / 90 + this.phase) % 2 ? 3 : 1;
    this.wings.forEach((wing, side) => {
      wing
        .setPosition(x + (side ? 1 + open / 2 : -open / 2), y)
        .setSize(open, 4)
        .setDepth(y + 30);
    });
  }
}
