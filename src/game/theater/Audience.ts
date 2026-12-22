import type * as Phaser from 'phaser';
import { AUDIENCE } from '@/content/maps/theater';
import { rootArt } from '../roots/art';

/** A plateia de madeira. Reage à luta e, no fim, vira o rosto. */
export class Audience {
  private readonly seats: Phaser.GameObjects.Image[];

  constructor(private readonly scene: Phaser.Scene) {
    this.seats = AUDIENCE.map(({ kind, x, y }) =>
      scene.add.image(x, y, rootArt(kind)).setOrigin(0.5, 1).setDepth(y),
    );
  }

  /** Pulam nos lugares, cada um no seu tempo. */
  cheer(times = 2): void {
    this.seats.forEach((seat, i) => {
      const { y } = AUDIENCE[i] ?? seat;
      this.scene.tweens.killTweensOf(seat);
      seat.setY(y);
      this.scene.tweens.add({
        targets: seat,
        y: y - 5 - (i % 3) * 2,
        delay: (i * 37) % 160,
        duration: 110,
        yoyo: true,
        repeat: times,
        ease: 'Quad.easeOut',
      });
    });
  }

  /** Todos viram o rosto para o palco inteiro ao mesmo tempo. */
  stare(): void {
    this.seats.forEach((seat, i) => {
      this.scene.tweens.killTweensOf(seat);
      seat.setY(AUDIENCE[i]?.y ?? seat.y).setTexture(rootArt(`${AUDIENCE[i]?.kind}-face`));
    });
  }

  /** Os fios deles se soltam. */
  slump(): void {
    this.seats.forEach((seat, i) => {
      this.scene.tweens.add({
        targets: seat,
        angle: i % 2 ? 16 : -16,
        scaleY: 0.82,
        delay: (i * 53) % 420,
        duration: 260,
        ease: 'Bounce.easeOut',
      });
    });
  }
}
