import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';

const FLAME = [0xfff3b0, 0xffb347, 0xe8623a];

/** Fogueira acesa: lenha, fogo e uma roda de luz grande no chão. */
export function lightCampfire(scene: Phaser.Scene, { x, y }: Point): void {
  const wood = scene.add.graphics().setDepth(y - 1);
  wood
    .fillStyle(0x07060e)
    .fillRect(x - 13, y - 6, 26, 8)
    .fillStyle(0x6a4a44)
    .fillRect(x - 12, y - 5, 24, 3)
    .fillStyle(0x4a3438)
    .fillRect(x - 9, y - 2, 18, 3)
    .fillStyle(0xff9a4a)
    .fillRect(x - 5, y - 5, 10, 2);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    wood
      .fillStyle(0x07060e)
      .fillRect(
        Math.round(x + Math.cos(angle) * 17) - 4,
        Math.round(y + Math.sin(angle) * 8) - 3,
        8,
        6,
      )
      .fillStyle(0x686c88)
      .fillRect(
        Math.round(x + Math.cos(angle) * 17) - 3,
        Math.round(y + Math.sin(angle) * 8) - 2,
        6,
        3,
      );
  }
  scene.add
    .particles(x, y - 5, pixelTexture(scene), {
      x: { min: -6, max: 6 },
      speedY: { min: -42, max: -20 },
      speedX: { min: -5, max: 5 },
      lifespan: { min: 300, max: 760 },
      scale: { start: 5, end: 1 },
      tint: FLAME,
      frequency: 22,
      quantity: 2,
      advance: 800,
    })
    .setDepth(y + 1);
  scene.add
    .particles(x, y - 18, pixelTexture(scene), {
      x: { min: -8, max: 8 },
      speedY: { min: -30, max: -14 },
      speedX: { min: -9, max: 9 },
      lifespan: { min: 900, max: 2200 },
      alpha: { start: 1, end: 0 },
      tint: FLAME,
      blendMode: 'ADD',
      frequency: 150,
    })
    .setDepth(y + 60);
  const fire = addGlow(scene, x, y - 12, { radius: 74, alpha: 0.5, depth: y + 1, color: 0xff9a4a });
  scene.tweens.add({
    targets: fire,
    alpha: 0.68,
    duration: 190,
    yoyo: true,
    repeat: -1,
    ease: 'Stepped',
    easeParams: [3],
  });
}
