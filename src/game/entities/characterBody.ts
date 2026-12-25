import type * as Phaser from 'phaser';
import type { Action } from '@/art/characters/poses.mjs';
import { DIRECTIONS, type Direction } from '@/core/movement/direction';
import { COLUMNS, spanOf } from './bodyPainter';

const FRAME = 56;
/** Quadros por segundo das ações que se repetem. As outras duram o que o golpe durar. */
const LOOPS: Partial<Record<Action, number>> = { idle: 7, move: 12, charge: 7 };
const ONCE: readonly Action[] = ['blow1', 'blow2', 'blow3', 'roll', 'hurt'];

/** Pede ao carregador da cena um corpo de public/assets/characters. */
export function loadBodySheet(scene: Phaser.Scene, name: string): void {
  if (scene.textures.exists(name)) return;
  scene.load.spritesheet(name, `assets/characters/${name}.png`, {
    frameWidth: FRAME,
    frameHeight: FRAME,
  });
}

export const bodyAnimation = (name: string, action: Action, direction: Direction) =>
  `${name}-${action}-${direction}`;

/** O quadro de uma pose, contado do começo da folha. */
export const bodyFrame = (action: Action, direction: Direction, index: number): number =>
  DIRECTIONS.indexOf(direction) * COLUMNS + spanOf(action).first + index;

/** Quem só anda tem duas ações na folha; quem luta tem todas. */
export function isFighter(scene: Phaser.Scene, name: string): boolean {
  const texture = scene.textures.get(name);
  return Math.round(texture.getSourceImage().width / texture.get(0).width) === COLUMNS;
}

/** Cria as animações de um corpo carregado, nas 8 direções. */
export function createBodyAnimations(scene: Phaser.Scene, name: string): void {
  if (scene.anims.exists(bodyAnimation(name, 'idle', 'down'))) return;
  const texture = scene.textures.get(name);
  const columns = Math.round(texture.getSourceImage().width / texture.get(0).width);
  const actions: readonly Action[] = isFighter(scene, name)
    ? ['idle', 'move', 'charge', ...ONCE]
    : ['idle', 'move'];
  DIRECTIONS.forEach((direction, row) => {
    for (const action of actions) {
      const { first, count } = spanOf(action);
      const start = row * columns + first;
      const loop = LOOPS[action];
      scene.anims.create({
        key: bodyAnimation(name, action, direction),
        frames: scene.anims.generateFrameNumbers(name, { start, end: start + count - 1 }),
        frameRate: loop ?? 14,
        repeat: loop ? -1 : 0,
      });
    }
  });
}
