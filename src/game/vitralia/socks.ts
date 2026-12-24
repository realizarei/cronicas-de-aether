import type * as Phaser from 'phaser';
import type { Hound } from '../brasa/Hound';

const WOOL = [240, 228, 212] as const;
const CUFF = [201, 90, 96] as const;

/** A mesma folha do Carvão, com uma meia em cada pata. Ele odeia. */
function socksTexture(scene: Phaser.Scene, key: string): string {
  const name = `socks-${key}`;
  if (scene.textures.exists(name)) return name;
  const source = scene.textures.get(key);
  const image = source.getSourceImage() as HTMLImageElement;
  const canvas = scene.textures.createCanvas(name, image.width, image.height);
  if (!canvas) return key;
  const context = canvas.getContext();
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, image.width, image.height);
  const alphaAt = (x: number, y: number) => (y * image.width + x) * 4 + 3;
  for (const frame of source.getFrameNames()) {
    const { cutX, cutY, cutWidth, cutHeight } = source.get(frame);
    canvas.add(frame, 0, cutX, cutY, cutWidth, cutHeight);
    // O chão do quadro é a linha mais baixa com desenho.
    let ground = cutHeight - 1;
    const isEmpty = (row: number) => {
      for (let x = cutX; x < cutX + cutWidth; x++)
        if (pixels.data[alphaAt(x, cutY + row)]) return false;
      return true;
    };
    while (ground > 0 && isEmpty(ground)) ground--;
    for (let row = Math.max(0, ground - 4); row < ground; row++)
      for (let x = cutX; x < cutX + cutWidth; x++) {
        const at = alphaAt(x, cutY + row);
        if (!pixels.data[at]) continue;
        pixels.data.set(row === ground - 4 ? CUFF : WOOL, at - 3);
      }
  }
  context.putImageData(pixels, 0, 0);
  canvas.refresh();
  return name;
}

/** Em Vitrália se anda de meias. */
export function wearSocks(scene: Phaser.Scene, hound: Hound | undefined): void {
  if (!hound) return;
  const frame = hound.sprite.frame.name;
  hound.sprite.setTexture(socksTexture(scene, hound.sprite.texture.key), frame);
}
