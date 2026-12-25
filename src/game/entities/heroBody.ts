import type * as Phaser from 'phaser';
import type { Dressed } from '@/art/characters/dress.mjs';
import { defaultLook } from '@/content/looks';
import { dressed } from '@/shared/dressed';
import { playerStore } from '@/shared/stores/playerStore';
import { paintBody } from './bodyPainter';

/**
 * Desenha o corpo na hora e devolve o nome dele. Cada combinação é desenhada uma vez só;
 * depois, a textura vale para todas as cenas.
 */
export function makeBody(scene: Phaser.Scene, who: Dressed): string {
  const name = `body:${JSON.stringify(who)}`;
  paintBody(scene, name, who);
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
