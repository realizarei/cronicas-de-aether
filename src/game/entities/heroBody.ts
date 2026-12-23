import type * as Phaser from 'phaser';
import { type Dressed, drawSheet } from '@/art/characters/dress.mjs';
import { SIZE } from '@/art/characters/figure.mjs';
import { defaultLook } from '@/content/looks';
import { dressed } from '@/shared/dressed';
import { playerStore } from '@/shared/stores/playerStore';

/**
 * Desenha o corpo na hora e devolve o nome dele. Cada combinação é desenhada uma vez só;
 * depois, a textura vale para todas as cenas.
 */
export function makeBody(scene: Phaser.Scene, who: Dressed): string {
  const name = `body:${JSON.stringify(who)}`;
  if (scene.textures.exists(name)) return name;
  const { data, width, height } = drawSheet(who);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.putImageData(new ImageData(data, width, height), 0, 0);
  scene.textures.addSpriteSheet(name, canvas as unknown as HTMLImageElement, {
    frameWidth: SIZE,
    frameHeight: SIZE,
  });
  return name;
}

/** O corpo do jogador como ele está agora. */
export function playerBody(scene: Phaser.Scene): string {
  const { race, job, look } = playerStore.getState();
  const id = race?.id ?? 'humano';
  return makeBody(
    scene,
    dressed(id, job?.id ?? (race ? null : 'guerreiro'), look ?? defaultLook(id)),
  );
}
