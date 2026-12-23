import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { IRON, LAVA, STONE } from './palette.mjs';

const EDGE = 58;

/** Lava que emenda nos quatro lados. */
export function paintLava() {
  const size = 160;
  const canvas = new Canvas(size, size);
  const wrap = (x, y, s, seed) => {
    const [u, v] = [(x / size) * Math.PI * 2, (y / size) * Math.PI * 2];
    return (
      fractalNoise(Math.cos(u) * s + seed, Math.sin(u) * s + Math.cos(v) * s + seed * 2) * 0.5 +
      fractalNoise(Math.sin(v) * s + seed, Math.cos(u + v) * s) * 0.5
    );
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const crust = wrap(x, y, 1.7, 3);
      const vein = Math.abs(wrap(x, y, 2.6, 8) - 0.5);
      canvas.set(
        x,
        y,
        rampColor(LAVA, vein < 0.025 ? 1.2 : vein < 0.06 ? 2.4 : 3.2 + crust * 4.2, x, y),
      );
    }
  return canvas;
}

/** Uma placa de pedra boiando. Quente, ela está para afundar. */
export function paintSlab({ rx, ry }, isHot) {
  const deep = 20;
  const canvas = new Canvas(rx * 2 + 12, ry * 2 + deep + 12);
  const [cx, cy] = [rx + 6, ry + 6];
  const inside = (x, y) =>
    Math.hypot((x - cx) / rx, (y - cy) / ry) +
    (fractalNoise(x / 15 + (isHot ? 0 : 0), y / 12) - 0.5) * 0.2;
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const d = inside(x, y);
      if (d < 1) {
        const crack = Math.abs(fractalNoise(x / 17 + 4, y / 14) - 0.5);
        const glow = crack < (isHot ? 0.05 : 0.014);
        canvas.set(
          x,
          y,
          d > 0.96
            ? INK
            : glow
              ? LAVA[isHot ? 1 : 3]
              : rampColor(
                  isHot ? ['#d98a6a', '#a8504a', '#7c3444', '#54243c'] : STONE,
                  1 + d * 1.3 + (fractalNoise(x / 9, y / 7) - 0.5) * 1.8,
                  x,
                  y,
                ),
        );
        continue;
      }
      let drop = 1;
      while (drop < deep && inside(x, y - drop) >= 1) drop++;
      if (drop < deep)
        canvas.set(
          x,
          y,
          drop > deep - 5
            ? LAVA[2 + (x % 2)]
            : rampColor(STONE, 3.4 + drop / 9 + (fractalNoise(x / 4, y / 12) - 0.5), x, y),
        );
    }
  return canvas;
}

/** A cidade: chapas de ferro sobre a boca do vulcão, e a lava lá embaixo. */
export function paintCity({ width, height, rooms, paths }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(90);
  const field = measure(width, height, rooms, paths);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside < 0) {
        paintPlate(x, y, inside);
        continue;
      }
      let drop = 1;
      while (drop <= EDGE && at(x, y - drop) >= 0) drop++;
      if (drop <= EDGE) {
        const rib = Math.floor(x / 13) % 3 === 0 ? 1.1 : 0;
        const heat = drop > EDGE - 16 ? (drop - EDGE + 16) / 16 : 0;
        canvas.set(
          x,
          y,
          drop < 3
            ? INK
            : heat > 0.55 && (x + y) % 2
              ? LAVA[4]
              : rampColor(
                  IRON,
                  3 + drop / 22 + rib + (fractalNoise(x / 5, y / 24) - 0.5) * 1.4,
                  x,
                  y,
                ),
        );
        continue;
      }
      // Longe, a lava some na fumaça.
      const depth = Math.hypot((x - width / 2) / 640, (y - height / 2) / 560);
      const crust = fractalNoise(x / 46, y / 30);
      const vein = Math.abs(fractalNoise(x / 34 + 9, y / 22) - 0.5);
      canvas.set(
        x,
        y,
        rampColor(
          LAVA,
          (vein < 0.02 ? 2.2 : vein < 0.045 ? 3.2 : 4.2 + crust * 1.6) + depth * 1.5,
          x,
          y,
        ),
      );
    }

  function paintPlate(x, y, inside) {
    if (inside > -2) return canvas.set(x, y, INK);
    if (inside > -8)
      return canvas.set(
        x,
        y,
        rampColor(
          ['#ffd66a', '#c4843c', '#7f4c34', '#4a2c30'],
          1 + -inside / 4 + (x % 11 < 2 ? 1 : 0),
          x,
          y,
        ),
      );
    const [row, shift] = [Math.floor(y / 30), Math.floor(y / 30) % 2 ? 24 : 0];
    const [px, py] = [(x + shift) % 48, y % 30];
    const seam = px < 1 || py < 1;
    const rivet = (px === 4 || px === 44) && (py === 4 || py === 26);
    const tint = fractalNoise(Math.floor((x + shift) / 48) * 3.1 + row * 1.7, row) * 1.1;
    const heat = fractalNoise(x / 70, y / 50) > 0.64 && seam;
    canvas.set(
      x,
      y,
      heat
        ? LAVA[3]
        : seam
          ? IRON[6]
          : rivet
            ? IRON[1]
            : rampColor(
                IRON,
                2.9 + tint + (px + py) / 60 + (fractalNoise(x / 12, y / 4) - 0.5) * 0.9,
                x,
                y,
              ),
    );
  }

  // Correntes grossas, dos quatro cantos até sumir na fumaça.
  for (const [x0, y0, x1, y1] of [
    [286, 420, 60, 20],
    [814, 420, 1040, 20],
    [300, 690, 40, 950],
    [806, 690, 1060, 950],
  ])
    for (let i = 0; i < 26; i++) {
      const [cx, cy] = [x0 + ((x1 - x0) * i) / 26, y0 + ((y1 - y0) * i) / 26];
      if (at(Math.round(cx), Math.round(cy)) < -6) continue;
      const [rx, ry] = i % 2 ? [6, 10] : [11, 8];
      for (let y = -ry - 1; y <= ry + 1; y++)
        for (let x = -rx - 1; x <= rx + 1; x++) {
          const d = Math.hypot(x / rx, y / ry);
          const [qx, qy] = [Math.round(cx + x), Math.round(cy + y)];
          if (d > 1.12 || d < 0.45) continue;
          canvas.set(qx, qy, d > 1 || d < 0.52 ? INK : rampColor(IRON, 1.6 + (x + y) / 9, qx, qy));
        }
    }
  for (let i = 0; i < 260; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * height)];
    if (at(x, y) > EDGE) canvas.set(x, y, LAVA[1 + (i % 2)]);
  }
  return canvas;
}
