import * as Phaser from 'phaser';
import { versioned } from '@/shared/assetUrl';

const isAsset = (url: unknown): url is string =>
  typeof url === 'string' && url.startsWith('assets/') && !url.includes('?');

/** Todo desenho que qualquer cena pedir vai com a versão no endereço. */
export function versionAssets(): void {
  const { prototype } = Phaser.Loader.LoaderPlugin;
  const add = prototype.addFile;
  prototype.addFile = function addVersioned(file) {
    for (const one of Array.isArray(file) ? file : [file])
      if (isAsset(one.url)) one.url = versioned(one.url);
    add.call(this, file);
  };
}
