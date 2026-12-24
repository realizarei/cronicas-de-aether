import type * as Phaser from 'phaser';

export const dreamArt = (name: string) => `dream-${name}`;
export const DREAM_COLORS = [0xf7c8e0, 0xd9a3e0, 0xb57edc, 0x5b4288];

const SHEETS: Record<string, [number, number]> = {
  nightmare: [128, 128],
  hearth: [64, 60],
  hand: [32, 40],
};

export function loadDreamArt(scene: Phaser.Scene, names: readonly string[]): void {
  for (const name of names) {
    const url = `assets/dream/${name}.png`;
    const size = SHEETS[name];
    if (size)
      scene.load.spritesheet(dreamArt(name), url, { frameWidth: size[0], frameHeight: size[1] });
    else scene.load.image(dreamArt(name), url);
  }
}
