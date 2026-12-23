import * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { touchInput } from '@/shared/touchInput';
import { HeldKeys } from './HeldKeys';

/** Lê o direcional da tela, ou WASD e setas, como um vetor com cada eixo entre -1 e 1. */
export class MoveInput {
  private readonly keys = new HeldKeys(window);

  constructor(scene: Phaser.Scene) {
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.keys.destroy());
    scene.events.once(Phaser.Scenes.Events.DESTROY, () => this.keys.destroy());
  }

  read(): Point {
    const { move } = touchInput;
    if (move.x || move.y) return move;
    const held = (...codes: string[]) => Number(this.keys.has(...codes));
    return {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
    };
  }
}
