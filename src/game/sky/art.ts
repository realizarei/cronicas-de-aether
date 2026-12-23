import type * as Phaser from 'phaser';

export const skyArt = (name: string) => `sky-${name}`;
export const BOLT_COLORS = [0xffffff, 0xe8fbff, 0x9fe8ff, 0x5aa8f0];
export const KITE_COUNT = 4;

/** As pipas aparecem em qualquer lugar em que se plane. */
export function preloadKites(scene: Phaser.Scene): void {
  if (scene.textures.exists(skyArt('kites'))) return;
  scene.load.spritesheet(skyArt('kites'), 'assets/sky/kites.png', {
    frameWidth: 30,
    frameHeight: 48,
  });
}
