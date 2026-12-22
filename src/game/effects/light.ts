import * as Phaser from 'phaser';
import { glowTexture } from './textures';

export const AETHER = 0x6ef3e0;
export const GOLD = 0xffc861;

export interface LightOptions {
  radius: number;
  alpha: number;
  depth: number;
  color?: number;
}

/** Halo que soma luz à cena. */
export function addGlow(
  scene: Phaser.Scene,
  x: number,
  y: number,
  { radius, alpha, depth, color = AETHER }: LightOptions,
): Phaser.GameObjects.Image {
  return scene.add
    .image(x, y, glowTexture(scene, radius))
    .setBlendMode(Phaser.BlendModes.ADD)
    .setTint(color)
    .setAlpha(alpha)
    .setDepth(depth);
}

/** Onda de luz que cresce e some. */
export function addPulse(
  scene: Phaser.Scene,
  x: number,
  y: number,
  options: Omit<LightOptions, 'alpha'>,
): void {
  const wave = addGlow(scene, x, y, { ...options, alpha: 0.9 }).setScale(0.2);
  scene.tweens.add({
    targets: wave,
    scale: 1.2,
    alpha: 0,
    duration: 900,
    ease: 'Cubic.easeOut',
    onComplete: () => wave.destroy(),
  });
}
