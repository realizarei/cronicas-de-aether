import * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { codesFor } from '@/shared/stores/keysStore';
import { touchInput } from '@/shared/touchInput';
import { HeldKeys } from './HeldKeys';

/** Lê o direcional da tela, ou as teclas de andar, como um vetor com cada eixo entre -1 e 1. */
export class MoveInput {
  private readonly keys = new HeldKeys(window);

  constructor(scene: Phaser.Scene) {
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.keys.destroy());
    scene.events.once(Phaser.Scenes.Events.DESTROY, () => this.keys.destroy());
  }

  read(): Point {
    const { move } = touchInput;
    if (move.x || move.y) return move;
    const held = (side: 'up' | 'left' | 'down' | 'right') =>
      Number(this.keys.has(...codesFor(side)));
    return {
      x: held('right') - held('left'),
      y: held('down') - held('up'),
    };
  }
}
