import { CRACK_DEEP, CRACKS, ESCAPE, isRubble, wallAt } from '../../../src/content/maps/escape.ts';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { ABYSS, DIRT, EMBER, IRON, ROCK, TIMBER } from './palette.mjs';

const WALL = 36;
const { width: W, height: H, slice } = ESCAPE;

const roughWall = (x, y) => wallAt(x, y) + (fractalNoise(x / 13, y / 13) - 0.5) * 11;
/** A borda de cima da fenda, irregular. */
const crackTop = (x, at) => at + (fractalNoise(x / 17, at) - 0.5) * 9;

function crackAt(x, y) {
  for (const at of CRACKS) {
    const top = crackTop(x, at);
    if (y >= top && y < top + CRACK_DEEP) return y - top;
  }
  return -1;
}

/** Um pedaço do túnel, a partir de `from`. */
function drawSlice(from) {
  const canvas = new Canvas(W, slice);
  for (let sy = 0; sy < slice; sy++)
    for (let x = 0; x < W; x++) {
      const y = from + sy;
      const inside = roughWall(x, y);
      const torch = Math.max(0, 1 - Math.hypot((x - W / 2) / 170, ((y % 380) - 190) / 150));
      if (inside < 0) {
        const deep = crackAt(x, y);
        if (deep >= 0) {
          const ember = fractalNoise(x / 9, y / 6);
          canvas.set(
            x,
            sy,
            deep < 2
              ? DIRT[0]
              : deep < 11
                ? rampColor(ROCK, 0.6 + deep / 4 + fractalNoise(x / 4, y / 9) * 2, x, y)
                : ember > 0.62
                  ? EMBER[4]
                  : rampColor(ABYSS, 1.4 + deep / 12, x, y),
          );
          continue;
        }
        const mottled = (fractalNoise(x / 21, y / 13) - 0.5) * 2.8;
        const edge = Math.max(0, 1 + inside / 14) * 2.2;
        const rail = Math.abs(Math.abs(x - W / 2 - Math.sin(y / 330) * 52) - 9);
        let color = rampColor(DIRT, 2.9 + mottled + edge - torch * 1.7, x, y);
        const pebble = fractalNoise(x / 2.6, y / 2.1);
        if (pebble > 0.8) color = DIRT[1];
        else if (pebble < 0.17) color = DIRT[5];
        // Restos de trilho que ela já mordeu.
        if (fractalNoise(3, y / 60) > 0.52) {
          if (y % 13 < 4 && rail < 9) color = TIMBER[y % 13 < 1 ? 1 : 3];
          if (rail < 1.3) color = IRON[y % 3 ? 2 : 3];
        }
        if (isRubble(x, y)) {
          const stone = fractalNoise(x / 8 + 40, y / 6);
          if (stone > 0.5) color = rampColor(ROCK, 3.6 - (stone - 0.5) * 11, x, y);
          else if (stone > 0.46) color = ROCK[5];
        }
        canvas.set(x, sy, color);
        continue;
      }
      let drop = 0;
      while (drop <= WALL && roughWall(x, y + drop) >= 0) drop += 1;
      if (drop <= WALL) {
        const layer = Math.floor((drop + fractalNoise(x / 26, 2) * 14) / 8);
        const bump = fractalNoise(x / 7 + layer * 9, layer + Math.floor(y / 90));
        const tone = 0.7 + (layer % 3) * 0.7 + (bump - 0.5) * 4 + (drop / WALL) * 1.3 - torch;
        const nugget = fractalNoise(x / 2.2 + 90, y / 2.2) > 0.87;
        canvas.set(
          x,
          sy,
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
      const facet = Math.abs(
        fractalNoise(x / 38, y / 28) - fractalNoise(x / 38 + 0.12, y / 28 + 0.1),
      );
      canvas.set(
        x,
        sy,
        rampColor(
          ROCK,
          2.6 + Math.min(1, inside / 60) * 2.4 - facet * 15 + dither(x, y) * 0.3,
          x,
          y,
        ),
      );
    }
  return canvas;
}

export function saveTunnel(folder) {
  for (let i = 0; i * slice < H; i++) drawSlice(i * slice).save(`${folder}/tunnel-${i}.png`);
}
