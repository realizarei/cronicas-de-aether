import type * as Phaser from 'phaser';
import { OASIS } from '@/content/maps/oasis';
import type { Point } from '@/core/movement/ellipse';

const STRENGTH = 0.5;
const TINT = 0xd9c8ff;

const wetness = ({ x, y }: Point) => {
  const { mirror } = OASIS;
  const r = Math.hypot((x - mirror.x) / mirror.rx, (y - mirror.y) / mirror.ry);
  return Math.max(0, Math.min(1, (1 - r) * 12));
};

interface Pair {
  source: Phaser.GameObjects.Sprite;
  image: Phaser.GameObjects.Image;
}

/** Reflexo de quem anda sobre o sal molhado. */
export class Reflections {
  private pairs: Pair[] = [];
  /** Quem ficou com o reflexo parado no lugar. */
  private stuck: Phaser.GameObjects.Sprite | undefined;
  private time = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  add(source: Phaser.GameObjects.Sprite): void {
    const image = this.scene.add
      .image(source.x, source.y, source.texture.key)
      .setOrigin(0.5, 0)
      .setFlipY(true)
      .setTint(TINT)
      .setDepth(0.6);
    this.pairs.push({ source, image });
  }

  /** O reflexo para de obedecer ao dono e olha para outro lado, até ser solto. */
  hold(source: Phaser.GameObjects.Sprite, frame: number | string): void {
    this.stuck = source;
    this.imageOf(source)?.setFrame(frame).setAlpha(0.85).clearTint();
  }

  release(): void {
    if (this.stuck) this.imageOf(this.stuck)?.setTint(TINT);
    this.stuck = undefined;
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    this.pairs = this.pairs.filter(({ source, image }) => {
      if (source.scene) return true;
      image.destroy();
      return false;
    });
    for (const { source, image } of this.pairs) {
      if (source === this.stuck) continue;
      image
        .setTexture(source.texture.key, source.frame.name)
        .setPosition(Math.round(source.x), Math.round(source.y) - 1)
        .setFlipX(source.flipX)
        .setScale(1, 0.92 + Math.sin(this.time / 420 + source.x) * 0.03)
        .setVisible(source.visible)
        .setAlpha(wetness(source) * STRENGTH);
    }
  }

  private imageOf(source: Phaser.GameObjects.Sprite) {
    return this.pairs.find((pair) => pair.source === source)?.image;
  }
}
