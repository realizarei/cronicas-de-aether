import * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { HeldKeys } from './HeldKeys';

/** Lê WASD e setas como um vetor com cada eixo entre -1 e 1. */
export class MoveInput {
  private readonly keys = new HeldKeys(window);

  constructor(scene: Phaser.Scene) {
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.keys.destroy());
    scene.events.once(Phaser.Scenes.Events.DESTROY, () => this.keys.destroy());
  }

  read(): Point {
    const held = (...codes: string[]) => Number(this.keys.has(...codes));
    return {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
    };
  }
}
