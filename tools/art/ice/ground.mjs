import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { DEEP, ICE, SNOW, STONE } from './palette.mjs';

const EDGE = 62;
const facet = (x, y, size, seed) => {
  // Cristais: cada pedaço tem uma cor só, cortado em diagonal.
  const u = Math.floor((x + y * 0.55) / size);
  const v = Math.floor((x - y * 0.8) / (size * 1.3));
  return fractalNoise(u * 2.7 + seed, v * 3.1 + seed);
};

/** Platôs de neve sobre um abismo de gelo. */
export function paintSnow({ width, height, rooms, paths }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, paths);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  const random = createRandom(12);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside < 0) {
        const drift = fractalNoise(x / 46, y / 22);
        const isIce = drift > 0.63 && inside < -26;
        const wind = fractalNoise(x / 30 + y / 60, y / 5);
        canvas.set(
          x,
          y,
          inside > -2
            ? INK
            : isIce
              ? rampColor(ICE, 0.9 + facet(x, y, 13, 3) * 1.7, x, y)
              : rampColor(
                  SNOW,
                  (inside > -8 ? -0.4 : 0.5) + (wind - 0.4) * 2 + (drift < 0.36 ? 0.8 : 0),
                  x,
                  y,
                ),
        );
        continue;
      }
      let drop = 1;
      while (drop <= EDGE && at(x, y - drop) >= 0) drop++;
      const tip = EDGE * (0.55 + fractalNoise(x / 9, 3) * 0.7);
      if (drop <= EDGE && drop <= tip) {
        const glow = drop < 9;
        canvas.set(
          x,
          y,
          drop > tip - 1.6
            ? DEEP[5]
            : glow
              ? rampColor(SNOW, 1.5 + drop / 5, x, y)
              : rampColor(ICE, 1.6 + (drop / tip) * 3 + facet(x, y * 0.4, 9, 7) * 1.6, x, y),
        );
        continue;
      }
      // Lá embaixo, uma aurora presa no gelo.
      const band = Math.sin(x / 90 + fractalNoise(x / 70, y / 90) * 7 + y / 150);
      const light = Math.max(0, band - 0.72) * 5;
      canvas.set(
        x,
        y,
        light > 0.5 && (x + y) % 2
          ? ['#2f8f9a', '#4a6ac0'][x % 160 < 80 ? 0 : 1]
          : rampColor(DEEP, 3.6 - light + (facet(x, y, 34, 1) - 0.5) * 2, x, y),
      );
    }
  for (let i = 0; i < 200; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * height)];
    if (at(x, y) < -6) canvas.set(x, y, i % 3 ? SNOW[3] : '#ffffff');
  }
  return canvas;
}

/** A prisão: chão de gelo escuro, paredes que ainda guardam gente. */
export function paintPrison({ width, height, rooms, paths }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, paths);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  const WALL = 74;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside < 0) {
        const crack = Math.abs(fractalNoise(x / 24, y / 18) - 0.5);
        canvas.set(
          x,
          y,
          inside > -2
            ? INK
            : crack < 0.0035
              ? ICE[1]
              : rampColor(ICE, 3.1 + facet(x, y, 26, 5) * 1.8 + (inside > -12 ? 0.7 : 0), x, y),
        );
        continue;
      }
      // A parede do fundo fica acima do chão.
      let rise = 1;
      while (rise <= WALL && at(x, y + rise) >= 0) rise++;
      if (rise <= WALL) {
        canvas.set(
          x,
          y,
          rise < 3 || rise === WALL
            ? INK
            : rampColor(ICE, 2 + facet(x, y * 0.5, 17, 9) * 2 + (rise / WALL) * 1.2, x, y),
        );
        continue;
      }
      canvas.set(x, y, rampColor(DEEP, 4 + (facet(x, y, 30, 2) - 0.5) * 1.6, x, y));
    }
  return canvas;
}

/** O lago: um céu inteiro embaixo dos pés. */
export function paintMirror({ width, height, floor }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(44);
  const edge = (x, y) =>
    Math.hypot((x - floor.x) / (floor.rx + 20), (y - floor.y) / (floor.ry + 16)) +
    (fractalNoise(x / 20, y / 16) - 0.5) * 0.07;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const d = edge(x, y);
      if (d > 1) {
        canvas.set(
          x,
          y,
          d < 1.012
            ? INK
            : rampColor(
                SNOW,
                0.8 + (fractalNoise(x / 30 + y / 60, y / 6) - 0.4) * 2 + (d - 1) * 2.6,
                x,
                y,
              ),
        );
        continue;
      }
      const veil = Math.sin(x / 70 + fractalNoise(x / 60, y / 80) * 6 + y / 90);
      const sheen = (x * 0.8 + y) % 170 < 12 && fractalNoise(x / 40, y / 30) > 0.45;
      canvas.set(
        x,
        y,
        d > 0.975
          ? ICE[0]
          : sheen
            ? rampColor(ICE, 3.4, x, y)
            : veil > 0.7
              ? rampColor(['#4ab8b8', '#35809c', '#2c5488', '#283c72'], (1 - veil) * 9, x, y)
              : rampColor(DEEP, 2.4 + (fractalNoise(x / 50, y / 40) - 0.5) * 2 + d * 0.7, x, y),
      );
    }
  for (let i = 0; i < 330; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * height)];
    if (edge(x, y) < 0.95) canvas.set(x, y, i % 4 ? DEEP[0] : '#ffffff');
  }
  return canvas;
}
/** A laje do lado de fora da prisão, para a neve cair em cima. */
export const slabColor = STONE;
