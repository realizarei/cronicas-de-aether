import type * as Phaser from 'phaser';

export const vitraliaArt = (name: string) => `vitralia-${name}`;
export const GLASS_COLORS = [0xe3f6f0, 0xb4e3d8, 0x7cc6b8, 0x54998f];
export const SAND_COLORS = [0xf3dfa6, 0xd9b978, 0xb08f5a];

const SHEETS: Record<string, [number, number]> = {
  case: [36, 52],
  boss: [184, 192],
  rubble: [16, 16],
};

export function loadVitraliaArt(scene: Phaser.Scene, names: readonly string[]): void {
  for (const name of names) {
    const url = `assets/vitralia/${name}.png`;
    const size = SHEETS[name];
    if (size)
      scene.load.spritesheet(vitraliaArt(name), url, {
        frameWidth: size[0],
        frameHeight: size[1],
      });
    else scene.load.image(vitraliaArt(name), url);
  }
}
