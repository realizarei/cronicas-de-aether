import type * as Phaser from 'phaser';
import { middleAt } from '@/content/maps/escape';
import { playSparks } from '../combat/combatEffects';
import { addGlow } from '../effects/light';
import { FIRE_COLORS, mineArt, ROCK_COLORS } from './art';

export const GRINDER_FRAME = { frameWidth: 236, frameHeight: 190 };
/** O quanto do corpo passa da linha em que ela morde. */
const OVERHANG = 0.74;
const [HELD, OFF] = [4, 5];

/** A Forja Viva correndo: come o túnel inteiro, da parede de lá até a de cá. */
export class Grinder {
  /** A linha em que ela morde. */
  y: number;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly fire: Phaser.GameObjects.Image;
  private time = 0;
  private state: 'run' | 'held' | 'off' = 'run';

  constructor(
    private readonly scene: Phaser.Scene,
    y: number,
    private readonly x: (y: number) => number = middleAt,
  ) {
    this.y = y;
    this.sprite = scene.add.sprite(0, 0, mineArt('grinder'), 0).setOrigin(0.5, OVERHANG);
    this.fire = addGlow(scene, 0, 0, { radius: 130, alpha: 0.7, depth: 1, color: 0xff7a3c });
    this.place(0);
  }

  get image(): Phaser.GameObjects.Sprite {
    return this.sprite;
  }

  hold(): void {
    this.state = 'held';
  }

  turnOff(): void {
    this.state = 'off';
    this.scene.tweens.add({ targets: this.fire, alpha: 0, duration: 1600 });
  }

  place(deltaMs: number): void {
    this.time += deltaMs;
    const frame = { run: Math.floor(this.time / 55) % 4, held: HELD, off: OFF }[this.state];
    const shake = this.state === 'off' ? 0 : this.state === 'held' ? 3 : 1.4;
    const x = this.x(this.y) + (Math.random() - 0.5) * shake;
    this.sprite
      .setFrame(frame)
      .setPosition(Math.round(x), Math.round(this.y + (Math.random() - 0.5) * shake))
      .setDepth(this.y);
    if (this.state !== 'off')
      this.fire
        .setPosition(x, this.y - 40)
        .setDepth(this.y + 1)
        .setAlpha(0.55 + Math.sin(this.time / 60) * 0.15);
    if (this.state === 'off' || Math.random() > deltaMs / 38) return;
    const at = { x: x + (Math.random() - 0.5) * 190, y: this.y + 8 };
    playSparks(this.scene, at, this.state === 'held' ? FIRE_COLORS : ROCK_COLORS, 5, this.y + 2);
  }

  destroy(): void {
    this.sprite.destroy();
    this.fire.destroy();
  }
}
