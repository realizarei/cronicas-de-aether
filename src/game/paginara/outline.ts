import type * as Phaser from 'phaser';

const INK = [46, 38, 32] as const;

/** A mesma folha de quadros, só com o contorno: é o que sobra de quem foi apagado. */
export function outlineTexture(scene: Phaser.Scene, key: string): string {
  const name = `outline-${key}`;
  if (scene.textures.exists(name)) return name;
  const source = scene.textures.get(key);
  const image = source.getSourceImage() as HTMLImageElement;
  const { width, height } = image;
  const canvas = scene.textures.createCanvas(name, width, height);
  if (!canvas) return key;
  const context = canvas.getContext();
  context.drawImage(image, 0, 0);
  const before = context.getImageData(0, 0, width, height);
  const after = context.createImageData(width, height);
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && (before.data[(y * width + x) * 4 + 3] ?? 0) > 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      if (solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1)) continue;
      after.data.set([...INK, 255], (y * width + x) * 4);
    }
  }
  context.putImageData(after, 0, 0);
  for (const frame of source.getFrameNames()) {
    const { cutX, cutY, cutWidth, cutHeight } = source.get(frame);
    canvas.add(frame, 0, cutX, cutY, cutWidth, cutHeight);
  }
  canvas.refresh();
  return name;
}
