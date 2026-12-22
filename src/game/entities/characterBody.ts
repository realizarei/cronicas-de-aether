import type * as Phaser from 'phaser';
import { DIRECTIONS, type Direction } from '@/core/movement/direction';

const FRAME = 40;
const FRAMES_PER_ANIMATION = 8;
const ATTACK_FRAMES = 4;

type BodyAction = 'idle' | 'move' | 'attack';

/** Pede ao carregador da cena um corpo de public/assets/characters. */
export function loadBodySheet(scene: Phaser.Scene, name: string): void {
  if (scene.textures.exists(name)) return;
  scene.load.spritesheet(name, `assets/characters/${name}.png`, {
    frameWidth: FRAME,
    frameHeight: FRAME,
  });
}

export const bodyAnimation = (name: string, action: BodyAction, direction: Direction) =>
  `${name}-${action}-${direction}`;

/** Cria as animações de um corpo carregado: 8 direções, parado, andando e atacando. */
export function createBodyAnimations(scene: Phaser.Scene, name: string): void {
  if (scene.anims.exists(bodyAnimation(name, 'idle', 'down'))) return;
  const texture = scene.textures.get(name);
  const columns = Math.round(texture.getSourceImage().width / texture.get(0).width);
  DIRECTIONS.forEach((direction, row) => {
    const first = row * columns;
    const add = (
      action: BodyAction,
      start: number,
      frameRate: number,
      count = FRAMES_PER_ANIMATION,
    ) =>
      scene.anims.create({
        key: bodyAnimation(name, action, direction),
        frames: scene.anims.generateFrameNumbers(name, {
          start,
          end: start + count - 1,
        }),
        frameRate,
        repeat: action === 'attack' ? 0 : -1,
      });
    add('idle', first, 7);
    add('move', first + FRAMES_PER_ANIMATION, 11);
    // Só quem tem classe luta; os outros corpos não têm essas colunas.
    const attack = first + FRAMES_PER_ANIMATION * 2;
    if (columns > FRAMES_PER_ANIMATION * 2) add('attack', attack, 14, ATTACK_FRAMES);
  });
}
