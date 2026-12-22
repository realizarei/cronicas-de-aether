import type * as Phaser from 'phaser';

export const rootArt = (name: string) => `roots-${name}`;

export const SAP_COLORS = [0xfffbd6, 0xffe27a, 0xffb03d, 0xe0702f];
export const SOIL_COLORS = [0xb98a86, 0x976a74, 0x785166];
export const SILK_COLORS = [0xffffff, 0xe8e4f2, 0xc0b8d6];
export const WOOD_COLORS = [0xe2b083, 0xc48b62, 0xa06a50];
export const SAP_LIGHT = 0xffb03d;
export const CYAN_LIGHT = 0x4fe3dc;
export const PINK_LIGHT = 0xee6fc8;

export function loadRootImages(scene: Phaser.Scene, names: Iterable<string>): void {
  for (const name of new Set(names)) scene.load.image(rootArt(name), `assets/roots/${name}.png`);
}

/** Luz dos fungos, por tipo. */
export const FUNGUS_LIGHTS: Record<string, { up: number; radius: number; color: number }> = {
  'fungus-tall': { up: 32, radius: 46, color: CYAN_LIGHT },
  'fungus-wide': { up: 24, radius: 50, color: PINK_LIGHT },
  'fungus-small': { up: 8, radius: 22, color: CYAN_LIGHT },
};
