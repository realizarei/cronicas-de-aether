import * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { aimTexture } from '../combat/combatEffects';

/** Mouse para mirar e atacar, Espaço para rolar e Q e R para as habilidades. */
export class CombatInput {
  private readonly roll: Phaser.Input.Keyboard.Key;
  private readonly skill: Phaser.Input.Keyboard.Key;
  private readonly star: Phaser.Input.Keyboard.Key;
  private readonly cursor: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Teclado indisponível');
    const { SPACE, Q, R } = Phaser.Input.Keyboard.KeyCodes;
    this.roll = keyboard.addKey(SPACE, false);
    this.skill = keyboard.addKey(Q, false);
    this.star = keyboard.addKey(R, false);
    this.cursor = scene.add
      .image(0, 0, aimTexture)
      .setScrollFactor(0)
      .setDepth(Number.MAX_SAFE_INTEGER);
    scene.input.setDefaultCursor('none');
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.input.setDefaultCursor('default'));
  }

  update(): void {
    const { x, y } = this.scene.input.activePointer;
    this.cursor.setPosition(Math.round(x), Math.round(y));
  }

  /** Ponto do mundo sob o cursor. */
  aim(): Point {
    const { x, y } = this.scene.input.activePointer;
    return this.scene.cameras.main.getWorldPoint(x, y);
  }

  /** Cliques que começaram na interface não atacam. */
  isAttacking(): boolean {
    const pointer = this.scene.input.activePointer;
    return pointer.leftButtonDown() && pointer.downElement === this.scene.game.canvas;
  }

  /** Consome os toques desde a última leitura. Leia também quando for ignorá-los. */
  presses(): { roll: boolean; skill: boolean; star: boolean } {
    const { JustDown } = Phaser.Input.Keyboard;
    return { roll: JustDown(this.roll), skill: JustDown(this.skill), star: JustDown(this.star) };
  }
}
