import type * as Phaser from 'phaser';

const PIXEL = 'pixel';
// Matriz de Bayer 4x4: distribui os pixels do degradê sem suavizar a pixel art.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GLOW_BANDS = 7;

function createCanvas(scene: Phaser.Scene, key: string, size: number) {
  const texture = scene.textures.createCanvas(key, size, size);
  if (!texture) throw new Error(`Não foi possível criar a textura ${key}`);
  return texture;
}

/** Textura branca de 1 pixel, base das partículas. */
export function pixelTexture(scene: Phaser.Scene): string {
  if (!scene.textures.exists(PIXEL)) {
    const texture = createCanvas(scene, PIXEL, 1);
    texture.context.fillStyle = '#ffffff';
    texture.context.fillRect(0, 0, 1, 1);
    texture.refresh();
  }
  return PIXEL;
}

/** Halo branco em faixas pontilhadas, para tingir e somar à cena como luz. */
export function glowTexture(scene: Phaser.Scene, radius: number): string {
  const key = `glow-${radius}`;
  if (scene.textures.exists(key)) return key;
  const size = radius * 2;
  const texture = createCanvas(scene, key, size);
  const image = texture.context.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.min(1, Math.hypot(x + 0.5 - radius, y + 0.5 - radius) / radius);
      const threshold = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
      const strength = Math.floor((1 - distance) * GLOW_BANDS + threshold) / GLOW_BANDS;
      image.data.set([255, 255, 255, Math.round(Math.min(1, strength) * 255)], (y * size + x) * 4);
    }
  }
  texture.context.putImageData(image, 0, 0);
  texture.refresh();
  return key;
}
