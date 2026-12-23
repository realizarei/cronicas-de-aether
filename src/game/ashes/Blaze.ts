import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { addGlow } from '../effects/light';

export const ashArt = (name: string) => `ashes-${name}`;
export const BLAZE_FRAME = { frameWidth: 56, frameHeight: 78 };
export const EMBERS = [0xfff0a8, 0xffb040, 0xf0603a];

interface Flame {
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  turn: number;
  size: number;
}

/** Todo o fogo de uma cena. */
export class Blaze {
  private flames: Flame[] = [];
  private time = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  add({ x, y }: Point, size = 1, depth = y + 1): void {
    const sprite = this.scene.add
      .sprite(x, y, ashArt('blaze'), 0)
      .setOrigin(0.5, 0.95)
      .setScale(0)
      .setDepth(depth);
    this.scene.tweens.add({ targets: sprite, scale: size, duration: 500, ease: 'Back.easeOut' });
    const glow = addGlow(this.scene, x, y - 20 * size, {
      radius: 70 * size,
      alpha: 0.42,
      depth: depth + 1,
      color: 0xff7a30,
    });
    this.flames.push({ sprite, glow, turn: Math.floor(Math.random() * 6), size });
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    for (const { sprite, glow, turn } of this.flames) {
      sprite.setFrame((Math.floor(this.time / 95) + turn) % 6);
      glow.setAlpha(0.36 + Math.sin(this.time / 90 + turn * 2) * 0.1);
    }
  }

  /** Apaga o que estiver perto de um ponto. */
  quench({ x, y }: Point, reach: number): void {
    this.flames = this.flames.filter(({ sprite, glow }) => {
      if (Math.hypot(sprite.x - x, sprite.y - y) > reach) return true;
      this.scene.tweens.add({
        targets: [sprite, glow],
        alpha: 0,
        duration: 600,
        onComplete: () => {
          sprite.destroy();
          glow.destroy();
        },
      });
      return false;
    });
  }
}
