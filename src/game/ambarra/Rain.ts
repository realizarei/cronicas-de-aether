import * as Phaser from 'phaser';
import type { Ellipse } from '@/core/movement/ellipse';
import { pixelTexture } from '../effects/textures';

const VEIL = 0xb4c4f0;
const DROPS = [0xffffff, 0xd6f4ff, 0x9fdcf5];

/** Chuva com sol: riscos na tela, anéis no chão e um véu fresco por cima da cidade. */
export class Rain {
  constructor(scene: Phaser.Scene, ground: Ellipse, front: number, fadeMs: number) {
    const { width, height } = scene.scale;
    const veil = scene.add
      .rectangle(0, 0, width, height, VEIL)
      .setOrigin(0)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(front - 1)
      .setAlpha(fadeMs ? 0 : 0.55);
    if (fadeMs) scene.tweens.add({ targets: veil, alpha: 0.55, duration: fadeMs });
    scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: -40, max: width + 60 },
        y: -12,
        speedY: { min: 330, max: 460 },
        speedX: { min: -70, max: -50 },
        scaleX: 1,
        scaleY: { min: 7, max: 14 },
        rotate: 9,
        lifespan: 900,
        alpha: { min: 0.35, max: 0.8 },
        tint: DROPS,
        frequency: 9,
        quantity: 2,
      })
      .setScrollFactor(0)
      .setDepth(front);
    // Pingos batendo no chão.
    scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: ground.x - ground.rx, max: ground.x + ground.rx },
        y: { min: ground.y - ground.ry, max: ground.y + ground.ry },
        lifespan: 260,
        scaleX: { start: 2, end: 9 },
        scaleY: 1,
        alpha: { start: 0.9, end: 0 },
        tint: DROPS,
        frequency: 7,
        quantity: 2,
      })
      .setDepth(2);
  }
}
