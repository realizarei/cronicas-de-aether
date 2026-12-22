import type * as Phaser from 'phaser';

export const mineArt = (name: string) => `mine-${name}`;
export const FIRE_COLORS = [0xfff3b0, 0xffd05a, 0xff9238, 0xe0502e];
export const IRON_COLORS = [0xeef2fb, 0xb3bcd6, 0x7c86aa, 0xf4a566];
export const ROCK_COLORS = [0xc48f78, 0xa06f66, 0x7f545b, 0x7a5788];
export const EMBER_LIGHT = 0xffa045;

/** Altura da chama de cada luz da mina e o alcance dela. */
export const MINE_LIGHTS: Record<string, { up: number; radius: number }> = {
  lamp: { up: 36, radius: 62 },
  'crystal-big': { up: 24, radius: 58 },
  'crystal-small': { up: 10, radius: 30 },
};

export function loadMineImages(scene: Phaser.Scene, names: Iterable<string>): void {
  for (const name of new Set(names)) scene.load.image(mineArt(name), `assets/mine/${name}.png`);
  scene.load.spritesheet(mineArt('flame'), 'assets/mine/flame.png', {
    frameWidth: 30,
    frameHeight: 58,
  });
}

/** Marca no chão onde algo vai cair, enchendo até a hora. */
export function drawMark(
  graphics: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  radius: number,
  share: number,
): void {
  const k = Math.max(0, Math.min(1, share));
  graphics
    .fillStyle(0xff6a3a, 0.16 + k * 0.16)
    .fillEllipse(x, y, radius * 2, radius * 1.24)
    .fillStyle(0xffd05a, 0.32)
    .fillEllipse(x, y, radius * 2 * k, radius * 1.24 * k)
    .lineStyle(2, 0xffd05a, 0.9)
    .strokeEllipse(x, y, radius * 2, radius * 1.24);
}
