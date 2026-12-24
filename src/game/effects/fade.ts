import type * as Phaser from 'phaser';

type Body = Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;

const mixes = new WeakMap<Body, Phaser.Filters.ColorMatrix>();

/** Tira a cor de um corpo aos poucos: 0 é inteiro, 1 é cinza. */
export function drainColor(sprite: Body, share: number): void {
  let mix = mixes.get(sprite);
  if (!mix) {
    sprite.enableFilters();
    mix = sprite.filters?.internal.addColorMatrix();
    if (!mix) return;
    mixes.set(sprite, mix);
  }
  mix.colorMatrix.reset();
  mix.colorMatrix.saturate(-Math.max(0, Math.min(1, share)));
}
