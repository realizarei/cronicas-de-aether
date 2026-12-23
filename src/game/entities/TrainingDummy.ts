import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';

/** Boneco de palha: mostra o dano, balança e nunca cai. */
export class TrainingDummy implements Target {
  readonly radius = 14;
  readonly alive = true;
  private readonly image: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    { x, y }: Point,
    texture: string,
    private readonly onHit: () => void,
  ) {
    this.image = scene.add.image(x, y, texture).setOrigin(0.5, 1).setDepth(y);
  }

  get center(): Point {
    return { x: this.image.x, y: this.image.y - 28 };
  }

  hurt({ damage, critical, from }: Hit): void {
    const { scene } = this.image;
    const { x, y } = this.center;
    floatText(scene, { x, y: y - 30 }, `${damage}`, critical ? '#ffd34d' : '#ffffff', critical);
    playSparks(scene, { x, y }, [0xf3d6a2, 0xe3bb82, 0xcc9c69], 7, this.image.depth + 1);
    scene.tweens.killTweensOf(this.image);
    scene.tweens.add({
      targets: this.image,
      angle: { from: x >= from.x ? 14 : -14, to: 0 },
      duration: 420,
      ease: 'Elastic.easeOut',
    });
    this.onHit();
  }
}
