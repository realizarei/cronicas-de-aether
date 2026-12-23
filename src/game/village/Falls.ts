import type * as Phaser from 'phaser';
import { pixelTexture } from '../effects/textures';

const WATER = [0xffffff, 0xc9fbff, 0x86e2f0];

/** A cachoeira que alimenta o riacho: lençol de água, riscos caindo e espuma no pé. */
export function addFalls(
  scene: Phaser.Scene,
  { x, top, bottom }: { x: number; top: number; bottom: number },
  width: number,
): void {
  const tall = bottom - top;
  const depth = 0.4;
  scene.add
    .rectangle(x, top, width + 4, tall, 0x2d619a)
    .setOrigin(0.5, 0)
    .setDepth(depth);
  scene.add.rectangle(x, top, width, tall, 0x4cb8e0).setOrigin(0.5, 0).setDepth(depth);
  const pixel = pixelTexture(scene);
  scene.add
    .particles(x, top, pixel, {
      x: { min: -width / 2 + 2, max: width / 2 - 2 },
      speedY: { min: 62, max: 96 },
      lifespan: (tall / 96) * 1000,
      scaleX: { min: 1, max: 3 },
      scaleY: { min: 6, max: 14 },
      alpha: { min: 0.5, max: 0.95 },
      tint: WATER,
      frequency: 14,
      quantity: 2,
      advance: 900,
    })
    .setDepth(depth + 0.05);
  scene.add
    .particles(x, bottom + 2, pixel, {
      x: { min: -width / 2 - 3, max: width / 2 + 3 },
      speedY: { min: -22, max: -6 },
      speedX: { min: -12, max: 12 },
      gravityY: 34,
      lifespan: { min: 400, max: 900 },
      scale: { min: 2, max: 5 },
      alpha: { start: 0.9, end: 0 },
      tint: WATER,
      frequency: 24,
      quantity: 2,
      advance: 900,
    })
    .setDepth(depth + 0.1);
}
