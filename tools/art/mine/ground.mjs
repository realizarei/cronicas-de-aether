import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure, strand } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { ABYSS, DIRT, EMBER, IRON, ROCK, TIMBER } from './palette.mjs';

const WALL = 40;
const CLIFF = 30;

/** Pinta a mina vista de cima: chão batido, paredes em camadas e o abismo. */
export function drawMine({ width, height, rooms, tunnels, pit, lights }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, tunnels);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  const warm = (x, y) =>
    lights.reduce(
      (best, light) =>
        Math.max(best, 1 - Math.hypot(x - light.x, (y - light.y) * 1.3) / light.radius),
      0,
    );
  const isPit = (x, y) => {
    if (!pit) return false;
    const wave = (fractalNoise(x / 30, 7) - 0.5) * 34;
    return y > pit.top + wave && y < pit.bottom + wave * 0.6;
  };

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      const light = warm(x, y);
      if (inside < 0) {
        const mottled = (fractalNoise(x / 21, y / 13) - 0.5) * 2.8;
        const edge = Math.max(0, 1 + inside / 15) * 2;
        const tone = 2.7 + mottled + edge + (at(x, y - 10) > 0 && !isPit(x, y - 10) ? 1.4 : 0);
        canvas.set(x, y, rampColor(DIRT, tone - light * 2.2, x, y));
        const pebble = fractalNoise(x / 2.6, y / 2.1);
        if (pebble > 0.8) canvas.set(x, y, light > 0.35 ? DIRT[0] : DIRT[1]);
        else if (pebble < 0.17) canvas.set(x, y, DIRT[4]);
        continue;
      }
      if (isPit(x, y)) {
        // Face do penhasco, debaixo de qualquer beirada, e o fundo que some no escuro.
        let up = 1;
        while (up <= CLIFF && at(x, y - up) >= 0 && isPit(x, y - up)) up++;
        if (up <= CLIFF) {
          const crack = fractalNoise(x / 5, y / 20 + 3);
          const tone = 0.9 + (up / CLIFF) * 3.6 + (crack - 0.5) * 3;
          canvas.set(x, y, up < 3 ? DIRT[1] : rampColor(ROCK, tone, x, y));
          continue;
        }
        const depth = fractalNoise(x / 60, y / 34);
        const ember = strand(x, y, 74, 13);
        const deep = Math.min(1, (y - pit.top) / 60);
        if (ember < 0.1 && deep > 0.8) canvas.set(x, y, ember < 0.04 ? EMBER[4] : EMBER[5]);
        else canvas.set(x, y, rampColor(ABYSS, 1 + deep * 1.6 + (0.5 - depth) * 4, x, y));
        continue;
      }
      let drop = 0;
      while (drop <= WALL && at(x, y + drop) >= 0) drop++;
      if (drop <= WALL) {
        // Parede em camadas, com pepitas.
        const layer = Math.floor((drop + fractalNoise(x / 26, 2) * 14) / 8);
        const bump = fractalNoise(x / 7 + layer * 9, layer);
        const tone = 0.5 + (layer % 3) * 0.7 + (bump - 0.5) * 4 + (drop / WALL) * 1.2 - light * 1.8;
        const nugget = fractalNoise(x / 2.2 + 90, y / 2.2) > 0.86;
        canvas.set(
          x,
          y,
          drop < 3
            ? ROCK[5]
            : drop > WALL - 2
              ? ROCK[0]
              : nugget
                ? EMBER[3]
                : rampColor(ROCK, tone, x, y),
        );
        continue;
      }
      if (inside < 2.5) {
        canvas.set(x, y, INK);
        continue;
      }
      const far = Math.min(1, inside / 80);
      const facet = Math.abs(
        fractalNoise(x / 38, y / 28) - fractalNoise(x / 38 + 0.12, y / 28 + 0.1),
      );
      canvas.set(x, y, rampColor(ROCK, 2.2 + far * 2.6 - facet * 16 + dither(x, y) * 0.3, x, y));
    }
  return canvas;
}

/** Fendas por onde a luz corre a cada batida. Imagem à parte, para o jogo acender e apagar. */
export function drawVeins({ width, height, rooms, tunnels, pit }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, tunnels);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = field[y * width + x];
      if (inside > 70 || (pit && inside > 0 && y > pit.top - 20 && y < pit.bottom + 10)) continue;
      const line = Math.min(strand(x, y, 96, 61), strand(x, y, 70, 17) * 1.5);
      if (line > 0.17 || fractalNoise(x / 30, y / 30 + 50) < 0.36) continue;
      canvas.set(x, y, line < 0.05 ? EMBER[1] : line < 0.1 ? EMBER[2] : EMBER[4]);
    }
  return canvas;
}

/** Trilho com dormentes. Sobre o abismo, escoras de madeira descem até sumir. */
export function paintTrack(canvas, line, isOverPit) {
  const spots = [];
  let walked = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    for (let s = 0; s < length; s += 0.5) {
      const k = s / length;
      spots.push({
        x: a.x + (b.x - a.x) * k,
        y: a.y + (b.y - a.y) * k,
        nx: -(b.y - a.y) / length,
        ny: (b.x - a.x) / length,
        d: walked + s,
      });
    }
    walked += length;
  }
  const dot = (x, y, color) => canvas.set(Math.round(x), Math.round(y), color);
  for (const { x, y, d } of spots)
    if (d % 46 < 0.5 && isOverPit(x, y))
      for (const side of [-7, 7])
        for (let h = 0; h < 46; h++)
          for (let i = -1; i <= 1; i++)
            if (h < 26 || dither(Math.round(x + side + i), Math.round(y + h)) > (h - 26) / 20)
              dot(
                x + side + i,
                y + h,
                TIMBER[Math.min(4, 2 + Math.floor(h / 14) + (i > 0 ? 1 : 0))],
              );
  for (const { x, y, nx, ny, d } of spots)
    if (d % 9 < 4)
      for (let i = -11; i <= 11; i += 0.5)
        dot(x + nx * i, y + ny * i, d % 9 < 1 ? TIMBER[0] : d % 9 < 3 ? TIMBER[1] : TIMBER[4]);
  for (const { x, y, nx, ny } of spots)
    for (const side of [-6, 6]) {
      dot(x + nx * side, y + ny * side + 1, INK);
      dot(x + nx * side, y + ny * side, IRON[1]);
    }
}
