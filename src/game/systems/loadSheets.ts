import type * as Phaser from 'phaser';

/** Prepara o carregamento dos desenhos de um reino: soltos ou em folhas de quadros. */
export function artOf(kingdom: string, sheets: Record<string, readonly [number, number]>) {
  const key = (name: string) => `${kingdom}-${name}`;
  const load = (scene: Phaser.Scene, names: readonly string[]) => {
    for (const name of names) {
      if (scene.textures.exists(key(name))) continue;
      const url = `assets/${kingdom}/${name}.png`;
      const size = sheets[name];
      if (size)
        scene.load.spritesheet(key(name), url, { frameWidth: size[0], frameHeight: size[1] });
      else scene.load.image(key(name), url);
    }
  };
  return { key, load };
}
