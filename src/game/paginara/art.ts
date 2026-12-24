import type * as Phaser from 'phaser';

export const paginaraArt = (name: string) => `paginara-${name}`;
export const PAPER_COLORS = [0xf6eedc, 0xc9b28f, 0x8b6f56, 0x2e2620];
export const RUBBER_COLORS = [0xf6d8cf, 0xe3aaa0, 0xbd7a7c, 0x93a7b8];

const SHEETS: Record<string, [number, number]> = {
  soldier: [32, 40],
  thrower: [32, 40],
  eraser: [192, 168],
  candle: [16, 32],
  flame: [32, 40],
};

export function loadPaginaraArt(scene: Phaser.Scene, names: readonly string[]): void {
  for (const name of names) {
    const url = `assets/paginara/${name}.png`;
    const size = SHEETS[name];
    if (size)
      scene.load.spritesheet(paginaraArt(name), url, {
        frameWidth: size[0],
        frameHeight: size[1],
      });
    else scene.load.image(paginaraArt(name), url);
  }
}
