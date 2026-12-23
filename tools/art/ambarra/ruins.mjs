import { Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { BUILDINGS } from './buildings.mjs';
import { WALL } from './palette.mjs';

/** A mesma casa depois do tremor: metade da parede de pé e o resto no chão. */
const ruined = (kind, seed) => () => {
  const house = BUILDINGS[kind]();
  const { width, height } = house;
  const canvas = new Canvas(width, height);
  const edge = (x) => height * (0.5 + (fractalNoise(x / 9, seed) - 0.5) * 0.75) + (x / width) * 16;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const from = (y * width + x) * 4;
      const over = y - edge(x);
      if (over < 0 || !house.data[from + 3]) continue;
      if (over < 2) canvas.set(x, y, INK);
      else house.data.copy(canvas.data, from, from, from + 4);
    }
  const random = createRandom(seed);
  const rubble = new Layer(width, height);
  for (let i = 0; i < 26; i++) {
    const k = random();
    const x = 8 + k * (width - 16);
    const size = 3 + random() * 7;
    const y = height - 4 - random() * 20 * Math.sin(k * Math.PI) - size * 0.4;
    const turn = random() * 3;
    rubble.polygon(
      [0, 1, 2, 3].map((corner) => [
        x + Math.cos(turn + corner * 1.57) * size,
        y + Math.sin(turn + corner * 1.57) * size * 0.72,
      ]),
      (px, py) => pick(WALL, 1.4 + (px - x + py - y) / size + (i % 3) * 0.4),
    );
  }
  // Uma viga e um pano que sobraram.
  rubble.stroke(
    (t) => [width * 0.3 + t * width * 0.42, height - 12 - t * 22],
    () => 2.4,
    (_t, u) => pick(['#a86f58', '#6f4348', '#432c3c'], 1 + u),
  );
  rubble.outline(INK).drawTo(canvas, 0);
  return canvas;
};

export const RUINS = {
  'house-dome-fallen': ruined('house-dome', 5),
  'house-tall-fallen': ruined('house-tall', 8),
  'house-flat-fallen': ruined('house-flat', 11),
  /** Poça da chuva na praça. */
  puddle: () => {
    const layer = new Layer(120, 46);
    layer.ellipse(60, 23, 57, 20, (x, y, u, v) => {
      const d = Math.hypot(u, v) + (fractalNoise(x / 13, y / 8) - 0.5) * 0.36;
      if (d > 0.94) return null;
      if (d > 0.84) return '#d6f4ff';
      return pick(['#8fb8e8', '#5c7cc4', '#3f5196', '#2f3a72'], 0.6 + (1 - d) * 2.6 + v * 0.6);
    });
    const canvas = new Canvas(120, 46);
    layer.drawTo(canvas, 0);
    return canvas;
  },
};
