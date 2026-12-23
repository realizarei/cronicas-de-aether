import * as Phaser from 'phaser';
import { glowTexture } from './textures';

export const AETHER = 0x6ef3e0;
export const GOLD = 0xffc861;

export interface LightOptions {
  radius: number;
  alpha: number;
  depth: number;
  color?: number;
}

export interface Lamp {
  image: Phaser.GameObjects.Image;
  radius: number;
  color: number;
}

const lamps = new WeakMap<Phaser.Scene, Lamp[]>();

/** Tudo o que brilha na cena agora. */
export const lightsOf = (scene: Phaser.Scene): readonly Lamp[] => lamps.get(scene) ?? [];

function register(scene: Phaser.Scene, lamp: Lamp): void {
  let list = lamps.get(scene);
  if (!list) {
    list = [];
    lamps.set(scene, list);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => lamps.delete(scene));
  }
  const all = list;
  all.push(lamp);
  lamp.image.once(Phaser.GameObjects.Events.DESTROY, () => {
    const at = all.indexOf(lamp);
    if (at >= 0) all.splice(at, 1);
  });
}

/** Halo que soma luz à cena e abre um clarão na escuridão. */
export function addGlow(
  scene: Phaser.Scene,
  x: number,
  y: number,
  { radius, alpha, depth, color = AETHER }: LightOptions,
): Phaser.GameObjects.Image {
  const image = scene.add
    .image(x, y, glowTexture(scene, radius))
    .setBlendMode(Phaser.BlendModes.ADD)
    .setTint(color)
    .setAlpha(alpha)
    .setDepth(depth);
  register(scene, { image, radius, color });
  return image;
}

/** Onda de luz que cresce e some. */
export function addPulse(
  scene: Phaser.Scene,
  x: number,
  y: number,
  options: Omit<LightOptions, 'alpha'>,
): void {
  const wave = addGlow(scene, x, y, { ...options, alpha: 0.9 }).setScale(0.2);
  scene.tweens.add({
    targets: wave,
    scale: 1.2,
    alpha: 0,
    duration: 900,
    ease: 'Cubic.easeOut',
    onComplete: () => wave.destroy(),
  });
}
